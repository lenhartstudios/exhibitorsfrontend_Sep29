import { Contact } from '../types';
import { generateContactHistorySummary } from '../utils/contactHistoryUtils';
import { 
  extractCompanyName,
  extractExpertise,
  extractEmailDomain,
  inferCompanyFromEmailDomain,
  inferCompanyWebsite
} from './llm/prompts';

export interface EnrichmentConfig {
  userProfile: string;
  userCompanyProfile: string;
  userCallToAction?: string;
  userCalendarLink?: string;
  enableRealAPI?: boolean;
  fallbackToMock?: boolean;
}

export interface EnrichmentResult {
  contactId: string;
  research: string;
  enrichedNote: string;
}

interface WebsiteSummaryResponse {
  summary: string;
  error?: string;
}

/**
 * Enrich contacts with research and enhanced notes using website summarization API
 */
export async function enrichContacts(
  contacts: Contact[],
  config: EnrichmentConfig,
  onProgress?: (progress: number) => void
): Promise<EnrichmentResult[]> {
  console.log('Starting contact enrichment process...', {
    contactCount: contacts.length,
    enableRealAPI: config.enableRealAPI,
    fallbackToMock: config.fallbackToMock,
    userProfileLength: config.userProfile?.length || 0,
    userCompanyProfileLength: config.userCompanyProfile?.length || 0
  });

  // Validate configuration
  if (!config.userProfile?.trim()) {
    throw new Error('User profile is required for contact enrichment');
  }

  if (!config.userCompanyProfile?.trim()) {
    throw new Error('User company profile is required for contact enrichment');
  }

  // Check if we should use real API
  const useRealAPI = config.enableRealAPI !== false; // Default to true
  const allowFallback = config.fallbackToMock !== false; // Default to true

  if (useRealAPI) {
    try {
      console.log('Using website summarization API for enrichment');
      return await enrichContactsWithAPI(contacts, config, onProgress);
    } catch (error) {
      console.error('API enrichment failed:', error);
      
      if (allowFallback) {
        console.warn('API enrichment failed, falling back to mock enrichment');
        return generateMockEnrichment(contacts, config, onProgress);
      } else {
        throw new Error(`API enrichment failed: ${error.message}. Fallback is disabled.`);
      }
    }
  } else {
    console.log('Using mock enrichment (API disabled)');
    return generateMockEnrichment(contacts, config, onProgress);
  }
}

/**
 * Enrich contacts using website summarization API
 */
async function enrichContactsWithAPI(
  contacts: Contact[],
  config: EnrichmentConfig,
  onProgress?: (progress: number) => void
): Promise<EnrichmentResult[]> {
  const enrichmentResults: EnrichmentResult[] = [];
  
  for (let i = 0; i < contacts.length; i++) {
    const contact = contacts[i];
    
    try {
      console.log(`Enriching contact ${i + 1}/${contacts.length}: ${contact.name}`);
      
      // Extract company website from contact data
      const companyWebsite = getCompanyWebsite(contact);
      
      if (!companyWebsite || companyWebsite === 'No website available') {
        console.log(`No website available for ${contact.name}, using mock data`);
        const mockResult = generateMockContactEnrichment(contact, config);
        enrichmentResults.push(mockResult);
      } else {
        // Get website summary from API
        console.log(`Getting website summary for ${companyWebsite}...`);
        const websiteSummary = await getWebsiteSummary(companyWebsite);
        
        // Generate research and enhanced notes based on summary
        const research = generateResearchFromSummary(contact, websiteSummary, config);
        const enrichedNote = generateEnhancedNotesFromSummary(contact, websiteSummary, config);
        
        const result: EnrichmentResult = {
          contactId: contact.id,
          research,
          enrichedNote
        };
        
        enrichmentResults.push(result);
        
        console.log(`Successfully enriched ${contact.name}`, {
          websiteSummaryLength: websiteSummary.length,
          researchLength: research.length,
          notesLength: enrichedNote.length
        });
      }
      
      // Report progress
      if (onProgress) {
        onProgress(((i + 1) / contacts.length) * 100);
      }
      
      // Add delay between requests to respect rate limits
      if (i < contacts.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
    } catch (error) {
      console.error(`Error enriching contact ${contact.name}:`, error);
      
      // Use mock data as fallback for individual contact failures
      const mockResult = generateMockContactEnrichment(contact, config);
      enrichmentResults.push(mockResult);
    }
  }
  
  console.log('API enrichment completed:', {
    enrichedCount: enrichmentResults.length,
    totalContacts: contacts.length
  });
  
  return enrichmentResults;
}

/**
 * Get website summary from the API
 */
async function getWebsiteSummary(websiteUrl: string): Promise<string> {
  const API_ENDPOINT = 'https://api.exhibitors.ai/v1/website/summarize';
  
  try {
    console.log(`Requesting website summary for: ${websiteUrl}`);
    
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: websiteUrl
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`API Error: ${response.status} ${errorData?.message || response.statusText}`);
    }
    
    const data: WebsiteSummaryResponse = await response.json();
    
    if (data.error) {
      throw new Error(`API returned error: ${data.error}`);
    }
    
    if (!data.summary) {
      throw new Error('API returned empty summary');
    }
    
    console.log('Website summary received:', {
      url: websiteUrl,
      summaryLength: data.summary.length,
      preview: data.summary.substring(0, 200) + '...'
    });
    
    return data.summary;
    
  } catch (error) {
    console.error('Website summary API failed:', error);
    throw new Error(`Failed to get website summary: ${error.message}`);
  }
}

/**
 * Extract company website from contact data
 */
function getCompanyWebsite(contact: Contact): string {
  // Check if there's a direct website field
  if (contact.website && contact.website !== 'Blank') {
    return contact.website;
  }
  
  // Try to infer from email domain
  const emailDomain = extractEmailDomain(contact.email);
  if (emailDomain && emailDomain !== 'Not available') {
    const commonProviders = [
      'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
      'icloud.com', 'protonmail.com', 'mail.com', 'yandex.com'
    ];
    
    if (!commonProviders.includes(emailDomain.toLowerCase())) {
      return `https://www.${emailDomain}`;
    }
  }
  
  // Try to construct from company name
  if (contact.company && contact.company !== 'Blank') {
    const companyDomain = contact.company
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .replace(/\s+/g, '');
    
    if (companyDomain.length > 2) {
      return `https://www.${companyDomain}.com`;
    }
  }
  
  return 'No website available';
}

/**
 * Generate research from website summary
 */
function generateResearchFromSummary(
  contact: Contact,
  websiteSummary: string,
  config: EnrichmentConfig
): string {
  const companyName = contact.company && contact.company !== 'Blank' ? contact.company : 'the company';
  const contactRole = contact.role && contact.role !== 'Blank' ? contact.role : 'their role';
  
  return `**COMPANY RESEARCH SUMMARY**

**Contact:** ${contact.name}
**Company:** ${companyName}
**Role:** ${contactRole}
**Email:** ${contact.email}

**WEBSITE ANALYSIS:**

${websiteSummary}

**STRATEGIC INSIGHTS:**

Based on the website analysis, ${companyName} appears to be positioned in their market with specific focus areas that align with current industry trends. ${contact.name}'s role as ${contactRole} suggests they would be involved in key decision-making processes related to their company's strategic initiatives.

**CONTACT CONTEXT:**

${contact.profile && contact.profile !== 'Blank' ? `Professional Profile: ${contact.profile}` : 'Limited profile information available.'}

${contact.notes && contact.notes !== 'Blank' ? `Additional Notes: ${contact.notes}` : 'No additional notes provided.'}

**MARKET POSITIONING:**

The website analysis reveals key information about ${companyName}'s market position, competitive advantages, and strategic direction. This intelligence can be leveraged to understand their current priorities and potential areas where our solutions could provide value.

**RESEARCH METHODOLOGY:**

This research was conducted using automated website analysis of ${companyName}'s official website. The summary provides insights into their business model, target markets, and strategic positioning based on publicly available information.

**Source:** Website analysis of ${getCompanyWebsite(contact)}
**Generated:** ${new Date().toLocaleString()}`;
}

/**
 * Generate enhanced notes from website summary
 */
function generateEnhancedNotesFromSummary(
  contact: Contact,
  websiteSummary: string,
  config: EnrichmentConfig
): string {
  const companyName = contact.company && contact.company !== 'Blank' ? contact.company : 'their organization';
  const contactRole = contact.role && contact.role !== 'Blank' ? contact.role : 'key decision maker';
  const userCompany = extractCompanyName(config.userCompanyProfile);
  const userExpertise = extractExpertise(config.userProfile);
  const originalNotes = contact.notes && contact.notes !== 'Blank' ? contact.notes : '';

  return `**EXECUTIVE SALES OPPORTUNITY: ${contact.name} at ${companyName}**

**STRATEGIC ASSESSMENT:**

${contact.name}, serving as ${contactRole} at ${companyName}, represents a high-value prospect for ${userCompany}. Based on comprehensive website analysis, we have identified specific opportunities for strategic engagement.

**COMPANY INTELLIGENCE:**

${websiteSummary}

**SALES OPPORTUNITY ANALYSIS:**

Based on the website analysis, ${companyName} demonstrates characteristics that align well with our value proposition in ${userExpertise}. Their current market position and strategic direction suggest potential areas where our solutions could deliver significant impact.

**ENGAGEMENT STRATEGY:**

1. **Value Alignment:** Position our conversation around their demonstrated priorities as revealed through their website content and strategic messaging.

2. **Decision Maker Access:** ${contact.name}'s role as ${contactRole} indicates they have influence over relevant decision-making processes.

3. **Timing Considerations:** Current market conditions and their strategic positioning create a compelling window for engagement.

**RECOMMENDED APPROACH:**

- Lead with insights about their industry and market position
- Reference specific elements from their website that align with our capabilities
- Focus on strategic outcomes rather than product features
- Demonstrate understanding of their business model and target markets

**CALL TO ACTION:**

${config.userCallToAction || "Schedule a strategic discussion to explore alignment opportunities and demonstrate how our expertise can accelerate their objectives."}

${config.userCalendarLink ? `**Scheduling:** ${config.userCalendarLink}` : ''}

**ORIGINAL CONTEXT:**

${originalNotes ? `Previous Notes: ${originalNotes}` : 'No previous contact context available.'}

**NEXT STEPS:**

1. Initiate contact with personalized outreach referencing their website insights
2. Prepare case studies relevant to their industry and business model
3. Schedule executive briefing focused on strategic alignment
4. Follow up with specific value propositions based on their demonstrated priorities

**Research Source:** Website analysis conducted ${new Date().toLocaleDateString()}
**Contact Priority:** High - Strategic alignment identified through comprehensive analysis`;
}

/**
 * Generate mock enrichment data (fallback when API is not available)
 */
async function generateMockEnrichment(
  contacts: Contact[],
  config: EnrichmentConfig,
  onProgress?: (progress: number) => void
): Promise<EnrichmentResult[]> {
  console.log('Generating mock enrichment data...');
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));

  const enrichmentResults: EnrichmentResult[] = contacts.map((contact, index) => {
    // Report progress
    if (onProgress) {
      onProgress(((index + 1) / contacts.length) * 100);
    }
    
    return generateMockContactEnrichment(contact, config);
  });

  console.log('Mock enrichment completed:', {
    enrichedCount: enrichmentResults.length
  });

  return enrichmentResults;
}

/**
 * Generate mock enrichment for a single contact
 */
function generateMockContactEnrichment(contact: Contact, config: EnrichmentConfig): EnrichmentResult {
  return {
    contactId: contact.id,
    research: generateMockResearch(contact),
    enrichedNote: generateMockEnrichedNote(contact, config.userProfile, config.userCompanyProfile)
  };
}

/**
 * Generate comprehensive research for a contact (mock version)
 */
function generateMockResearch(contact: Contact): string {
  const companyName = contact.company && contact.company !== 'Blank' ? contact.company : 'the company';
  const contactRole = contact.role && contact.role !== 'Blank' ? contact.role : 'their role';
  const industry = inferIndustryFromCompany(contact.company, contact.role);
  const companySize = inferCompanySize(contact.company);
  const recentTrends = getIndustryTrends(industry);
  const challenges = getIndustryChallenges(industry);

  return `**MOCK RESEARCH DATA - Configure website summarization API for real enrichment**

Research Summary for ${companyName}:

Company Overview: ${companyName} operates in the ${industry} sector and appears to be a ${companySize} organization based on available indicators. ${contact.name} serves as ${contactRole}, positioning them as a key decision-maker in their domain.

Industry Context: The ${industry} industry is currently experiencing ${recentTrends}. Companies in this space are particularly focused on ${challenges}.

Recent Developments: Based on publicly available information, organizations like ${companyName} are likely prioritizing digital transformation initiatives, operational efficiency improvements, and strategic partnerships to maintain competitive advantage.

Key Insights: ${contact.name}'s role as ${contactRole} suggests they would be involved in decisions related to ${getDecisionAreas(contactRole)}. Their background and position indicate they would be interested in solutions that address ${getRelevantSolutions(industry, contactRole)}.

Contact Profile: ${contact.profile && contact.profile !== 'Blank' ? `Additional context from their profile indicates: ${contact.profile.substring(0, 200)}${contact.profile.length > 200 ? '...' : ''}` : 'Limited additional profile information available.'}

**Note: This is mock research data. The system will use real website summarization API when properly configured to provide actual company intelligence and market insights.**`;
}

/**
 * Generate CEO-focused enriched note (mock version)
 */
function generateMockEnrichedNote(contact: Contact, userProfile: string, userCompanyProfile: string): string {
  const companyName = contact.company && contact.company !== 'Blank' ? contact.company : 'their organization';
  const contactRole = contact.role && contact.role !== 'Blank' ? contact.role : 'key decision maker';
  const userCompany = extractCompanyName(userCompanyProfile);
  const userExpertise = extractExpertise(userProfile);
  const originalNotes = contact.notes && contact.notes !== 'Blank' ? contact.notes : '';
  const industry = inferIndustryFromCompany(contact.company, contact.role);
  const valueProposition = generateValueProposition(industry, contactRole, userExpertise);
  const urgency = generateUrgencyFactors(industry);

  return `**MOCK ENHANCED NOTES - Configure website summarization API for real enrichment**

Executive Sales Opportunity: ${contact.name} at ${companyName}

Strategic Value: ${contact.name}, serving as ${contactRole} at ${companyName}, represents a high-value prospect for ${userCompany}. Their position indicates direct influence over ${getInfluenceAreas(contactRole)} decisions, making them an ideal entry point for strategic partnerships.

Business Case: ${valueProposition} Given the current ${industry} landscape, ${companyName} likely faces challenges around ${getIndustryChallenges(industry)}. Our expertise in ${userExpertise} positions us to deliver measurable value through ${getSpecificSolutions(industry)}.

Timing & Urgency: ${urgency} This creates a compelling window for engagement, as organizations are actively seeking partners who can help them navigate these challenges effectively.

${originalNotes ? `Additional Context: ${originalNotes}` : ''}

Recommended Approach: Position our conversation around their strategic initiatives and demonstrate how our proven track record in ${userExpertise} can accelerate their objectives. Focus on ROI, risk mitigation, and competitive advantage rather than product features.

Next Steps: Schedule an executive briefing to discuss their current priorities and explore alignment opportunities. Prepare case studies relevant to ${industry} sector and ${contactRole} personas.

**Note: This is mock enhanced notes. The system will use real website analysis to provide personalized insights and strategic recommendations when properly configured.**`;
}

// Helper functions for mock data generation (keeping existing implementations)

function extractEmailDomain(email: string): string {
  if (!email || email === 'Blank' || !email.includes('@')) {
    return 'Not available';
  }
  
  const domain = email.split('@')[1];
  return domain || 'Not available';
}

function inferIndustryFromCompany(company: string, role: string): string {
  if (!company || company === 'Blank') {
    return inferIndustryFromRole(role);
  }
  
  const companyLower = company.toLowerCase();
  const roleLower = (role || '').toLowerCase();
  
  if (companyLower.includes('bank') || companyLower.includes('financial') || 
      companyLower.includes('capital') || companyLower.includes('investment') ||
      companyLower.includes('credit') || companyLower.includes('insurance')) {
    return 'financial services';
  }
  
  if (companyLower.includes('tech') || companyLower.includes('software') ||
      companyLower.includes('systems') || companyLower.includes('digital') ||
      roleLower.includes('engineer') || roleLower.includes('developer')) {
    return 'technology';
  }
  
  if (companyLower.includes('health') || companyLower.includes('medical') ||
      companyLower.includes('pharma') || companyLower.includes('hospital')) {
    return 'healthcare';
  }
  
  if (companyLower.includes('manufacturing') || companyLower.includes('industrial') ||
      companyLower.includes('automotive') || companyLower.includes('aerospace')) {
    return 'manufacturing';
  }
  
  if (companyLower.includes('retail') || companyLower.includes('consumer') ||
      companyLower.includes('commerce') || companyLower.includes('store')) {
    return 'retail';
  }
  
  return 'business services';
}

function inferIndustryFromRole(role: string): string {
  if (!role || role === 'Blank') return 'business services';
  
  const roleLower = role.toLowerCase();
  
  if (roleLower.includes('tech') || roleLower.includes('engineer') || 
      roleLower.includes('developer') || roleLower.includes('architect')) {
    return 'technology';
  }
  
  if (roleLower.includes('finance') || roleLower.includes('accounting') || 
      roleLower.includes('treasury') || roleLower.includes('risk')) {
    return 'financial services';
  }
  
  if (roleLower.includes('marketing') || roleLower.includes('sales') || 
      roleLower.includes('business development')) {
    return 'sales and marketing';
  }
  
  return 'business services';
}

function inferCompanySize(company: string): string {
  if (!company || company === 'Blank') return 'mid-market';
  
  const companyLower = company.toLowerCase();
  
  const largeCompanyIndicators = [
    'bank', 'financial', 'corporation', 'international', 'global',
    'group', 'holdings', 'systems', 'solutions', 'technologies'
  ];
  
  if (largeCompanyIndicators.some(indicator => companyLower.includes(indicator))) {
    return 'enterprise-level';
  }
  
  if (companyLower.includes('llc') || companyLower.includes('consulting') ||
      companyLower.includes('services') || companyLower.includes('partners')) {
    return 'small to mid-market';
  }
  
  return 'mid-market';
}

function getIndustryTrends(industry: string): string {
  const trends = {
    'financial services': 'digital banking transformation, regulatory compliance automation, and fintech integration',
    'technology': 'AI adoption, cloud migration, and cybersecurity enhancement',
    'healthcare': 'telemedicine expansion, data analytics, and patient experience optimization',
    'manufacturing': 'Industry 4.0 implementation, supply chain digitization, and sustainability initiatives',
    'retail': 'omnichannel experiences, e-commerce optimization, and customer data analytics',
    'business services': 'digital transformation, process automation, and remote work optimization'
  };
  
  return trends[industry] || 'digital transformation and operational efficiency improvements';
}

function getIndustryChallenges(industry: string): string {
  const challenges = {
    'financial services': 'regulatory compliance, cybersecurity threats, and customer experience modernization',
    'technology': 'scalability, security, and competitive differentiation',
    'healthcare': 'patient data security, operational efficiency, and regulatory compliance',
    'manufacturing': 'supply chain resilience, quality control, and sustainability requirements',
    'retail': 'inventory management, customer retention, and market competition',
    'business services': 'operational efficiency, client satisfaction, and market differentiation'
  };
  
  return challenges[industry] || 'operational efficiency, cost management, and competitive positioning';
}

function getDecisionAreas(role: string): string {
  if (!role || role === 'Blank') return 'strategic initiatives';
  
  const roleLower = role.toLowerCase();
  
  if (roleLower.includes('ceo') || roleLower.includes('president') || roleLower.includes('chief')) {
    return 'strategic planning, major investments, and organizational direction';
  }
  
  if (roleLower.includes('director') || roleLower.includes('vp') || roleLower.includes('vice president')) {
    return 'departmental strategy, budget allocation, and operational improvements';
  }
  
  if (roleLower.includes('manager') || roleLower.includes('lead')) {
    return 'team operations, process improvements, and tactical implementations';
  }
  
  if (roleLower.includes('analyst') || roleLower.includes('specialist')) {
    return 'technical evaluations, vendor assessments, and implementation recommendations';
  }
  
  return 'operational decisions and process improvements';
}

function getRelevantSolutions(industry: string, role: string): string {
  const solutions = {
    'financial services': 'compliance automation, risk management platforms, and customer experience technologies',
    'technology': 'scalability solutions, security frameworks, and development tools',
    'healthcare': 'patient management systems, data analytics platforms, and compliance solutions',
    'manufacturing': 'supply chain optimization, quality management systems, and IoT implementations',
    'retail': 'customer analytics, inventory management, and e-commerce platforms',
    'business services': 'process automation, client management systems, and productivity tools'
  };
  
  return solutions[industry] || 'efficiency improvements, cost reduction, and competitive advantage solutions';
}

function generateValueProposition(industry: string, role: string, userExpertise: string): string {
  return `Our proven expertise in ${userExpertise} directly addresses the critical challenges facing ${industry} organizations today. We've helped similar companies achieve measurable improvements in operational efficiency, cost reduction, and competitive positioning.`;
}

function getInfluenceAreas(role: string): string {
  if (!role || role === 'Blank') return 'operational';
  
  const roleLower = role.toLowerCase();
  
  if (roleLower.includes('ceo') || roleLower.includes('president') || roleLower.includes('chief')) {
    return 'strategic and executive-level';
  }
  
  if (roleLower.includes('director') || roleLower.includes('vp')) {
    return 'departmental and strategic';
  }
  
  if (roleLower.includes('senior')) {
    return 'senior-level operational and tactical';
  }
  
  return 'operational and tactical';
}

function getSpecificSolutions(industry: string): string {
  const solutions = {
    'financial services': 'regulatory compliance automation, risk assessment tools, and customer onboarding optimization',
    'technology': 'scalable architecture design, security implementation, and performance optimization',
    'healthcare': 'patient data management, workflow automation, and compliance monitoring',
    'manufacturing': 'supply chain visibility, quality control systems, and predictive maintenance',
    'retail': 'customer journey optimization, inventory forecasting, and personalization engines',
    'business services': 'process standardization, client portal development, and performance analytics'
  };
  
  return solutions[industry] || 'customized solutions that drive measurable business outcomes';
}

function generateUrgencyFactors(industry: string): string {
  const urgencyFactors = {
    'financial services': 'Recent regulatory changes and increasing cybersecurity threats are driving immediate need for modernization.',
    'technology': 'Rapid market evolution and competitive pressure require swift adaptation and innovation.',
    'healthcare': 'Evolving patient expectations and regulatory requirements create urgency for digital transformation.',
    'manufacturing': 'Supply chain disruptions and sustainability mandates necessitate immediate operational improvements.',
    'retail': 'Changing consumer behaviors and market competition demand rapid response and adaptation.',
    'business services': 'Client expectations for digital experiences and operational efficiency continue to rise.'
  };
  
  return urgencyFactors[industry] || 'Current market conditions and competitive pressures create a compelling need for immediate action.';
}