import { Contact } from '../types';
import { LLMService, defaultLLMService } from './llm/llmService';
import { 
  RESEARCH_PROMPT, 
  ENHANCED_NOTES_PROMPT, 
  generatePrompt, 
  extractPromptVariables 
} from './llm/prompts';

export interface EnrichmentResult {
  contactId: string;
  research: string;
  enrichedNote: string;
}

export interface EnrichmentConfig {
  llmService?: LLMService;
  enableRealLLM?: boolean;
  fallbackToMock?: boolean;
}

/**
 * Enrich contacts with research and enhanced notes
 * Using LLM-powered analysis for comprehensive contact enrichment
 */
export async function enrichContacts(
  contacts: Contact[],
  userProfile: string,
  userCompanyProfile: string,
  config: EnrichmentConfig = {}
): Promise<EnrichmentResult[]> {
  const { 
    llmService = defaultLLMService, 
    enableRealLLM = true,
    fallbackToMock = true
  } = config;
  
  console.log('Starting contact enrichment process...', {
    contactCount: contacts.length,
    userProfileLength: userProfile.length,
    userCompanyProfileLength: userCompanyProfile.length,
    enableRealLLM,
    fallbackToMock,
    apiKeyConfigured: !!llmService.getConfig()
  });

  try {
    const enrichmentResults: EnrichmentResult[] = [];
    
    // Process contacts sequentially to avoid overwhelming the LLM service
    for (const contact of contacts) {
      console.log(`Enriching contact: ${contact.name} (${contacts.indexOf(contact) + 1}/${contacts.length})`);
      
      let research: string;
      let enrichedNote: string;
      
      if (enableRealLLM) {
        try {
          // Use LLM service for enrichment
          const promptVariables = extractPromptVariables(contact, userProfile, userCompanyProfile);
          
          console.log(`Starting LLM enrichment for ${contact.name}...`);
          
          // Generate research using LLM
          const researchPrompt = generatePrompt(RESEARCH_PROMPT, promptVariables);
          const researchResponse = await llmService.generateResponse(researchPrompt);
          research = researchResponse.content;
          
          // Generate enhanced notes using LLM
          const enhancedNotesPrompt = generatePrompt(ENHANCED_NOTES_PROMPT, promptVariables);
          const enhancedNotesResponse = await llmService.generateResponse(enhancedNotesPrompt);
          enrichedNote = enhancedNotesResponse.content;
          
          console.log(`LLM enrichment completed for ${contact.name}`, {
            researchLength: research.length,
            enhancedNoteLength: enrichedNote.length,
            researchTokens: researchResponse.usage?.totalTokens,
            enhancedNotesTokens: enhancedNotesResponse.usage?.totalTokens,
            rateLimiterStatus: llmService.getRateLimiterStatus()
          });
        } catch (llmError) {
          console.error(`LLM enrichment failed for ${contact.name}:`, {
            error: llmError.message,
            rateLimiterStatus: llmService.getRateLimiterStatus()
          });
          
          // Re-throw the error to let the UI handle it appropriately
          throw new Error(`LLM enrichment failed for ${contact.name}: ${llmError.message}`);
        }
      } else {
        // Fallback to mock implementation
        research = generateResearch(contact);
        enrichedNote = generateEnrichedNote(contact, userProfile, userCompanyProfile);
      }
      
      enrichmentResults.push({
        contactId: contact.id,
        research,
        enrichedNote
      });
    }

    console.log('Contact enrichment completed successfully:', {
      enrichedCount: enrichmentResults.length,
      sampleResearch: enrichmentResults[0]?.research?.substring(0, 100) + '...',
      method: enableRealLLM ? 'LLM-powered' : 'mock',
      fallbackUsed: fallbackToMock
    });

    return enrichmentResults;
  } catch (error) {
    console.error('Enrichment process failed:', error);
    throw new Error(`Failed to enrich contacts: ${error.message}`);
  }
}

/**
 * Enrich a single contact (useful for testing or individual enrichment)
 */
export async function enrichSingleContact(
  contact: Contact,
  userProfile: string,
  userCompanyProfile: string,
  config: EnrichmentConfig = {}
): Promise<EnrichmentResult> {
  const results = await enrichContacts([contact], userProfile, userCompanyProfile, config);
  return results[0];
}

/**
 * Generate comprehensive research for a contact
 * This is the fallback mock implementation
 */
function generateResearch(contact: Contact): string {
  const companyName = contact.company && contact.company !== 'Blank' ? contact.company : 'the company';
  const contactRole = contact.role && contact.role !== 'Blank' ? contact.role : 'their role';
  const industry = inferIndustryFromCompany(contact.company, contact.role);
  const companySize = inferCompanySize(contact.company);
  const recentTrends = getIndustryTrends(industry);
  const challenges = getIndustryChallenges(industry);

  return `Research Summary for ${companyName}:

Company Overview: ${companyName} operates in the ${industry} sector and appears to be a ${companySize} organization based on available indicators. ${contact.name} serves as ${contactRole}, positioning them as a key decision-maker in their domain.

Industry Context: The ${industry} industry is currently experiencing ${recentTrends}. Companies in this space are particularly focused on ${challenges}.

Recent Developments: Based on publicly available information, organizations like ${companyName} are likely prioritizing digital transformation initiatives, operational efficiency improvements, and strategic partnerships to maintain competitive advantage.

Key Insights: ${contact.name}'s role as ${contactRole} suggests they would be involved in decisions related to ${getDecisionAreas(contactRole)}. Their background and position indicate they would be interested in solutions that address ${getRelevantSolutions(industry, contactRole)}.

Contact Profile: ${contact.profile && contact.profile !== 'Blank' ? `Additional context from their profile indicates: ${contact.profile.substring(0, 200)}${contact.profile.length > 200 ? '...' : ''}` : 'Limited additional profile information available.'}`;
}

/**
 * Generate CEO-focused enriched note
 * This is the fallback mock implementation
 */
function generateEnrichedNote(contact: Contact, userProfile: string, userCompanyProfile: string): string {
  const companyName = contact.company && contact.company !== 'Blank' ? contact.company : 'their organization';
  const contactRole = contact.role && contact.role !== 'Blank' ? contact.role : 'key decision maker';
  const userCompany = extractCompanyName(userCompanyProfile);
  const userExpertise = extractExpertise(userProfile);
  const originalNotes = contact.notes && contact.notes !== 'Blank' ? contact.notes : '';
  const industry = inferIndustryFromCompany(contact.company, contact.role);
  const valueProposition = generateValueProposition(industry, contactRole, userExpertise);
  const urgency = generateUrgencyFactors(industry);

  return `Executive Sales Opportunity: ${contact.name} at ${companyName}

Strategic Value: ${contact.name}, serving as ${contactRole} at ${companyName}, represents a high-value prospect for ${userCompany}. Their position indicates direct influence over ${getInfluenceAreas(contactRole)} decisions, making them an ideal entry point for strategic partnerships.

Business Case: ${valueProposition} Given the current ${industry} landscape, ${companyName} likely faces challenges around ${getIndustryChallenges(industry)}. Our expertise in ${userExpertise} positions us to deliver measurable value through ${getSpecificSolutions(industry)}.

Timing & Urgency: ${urgency} This creates a compelling window for engagement, as organizations are actively seeking partners who can help them navigate these challenges effectively.

${originalNotes ? `Additional Context: ${originalNotes}` : ''}

Recommended Approach: Position our conversation around their strategic initiatives and demonstrate how our proven track record in ${userExpertise} can accelerate their objectives. Focus on ROI, risk mitigation, and competitive advantage rather than product features.

Next Steps: Schedule an executive briefing to discuss their current priorities and explore alignment opportunities. Prepare case studies relevant to ${industry} sector and ${contactRole} personas.`;
}

/**
 * Extract company name from user company profile
 */
function extractCompanyName(userCompanyProfile: string): string {
  const sentences = userCompanyProfile.split('.');
  const firstSentence = sentences[0] || userCompanyProfile;
  
  // Look for company indicators
  const companyIndicators = ['company', 'corporation', 'inc', 'llc', 'ltd', 'we are', 'we\'re'];
  const words = firstSentence.toLowerCase().split(' ');
  
  for (let i = 0; i < words.length; i++) {
    if (companyIndicators.some(indicator => words[i].includes(indicator))) {
      // Try to extract company name from context
      if (i > 0) return words.slice(0, i).join(' ');
    }
  }
  
  return 'our organization';
}

/**
 * Extract expertise from user profile
 */
function extractExpertise(userProfile: string): string {
  const expertiseKeywords = [
    'technology', 'software', 'consulting', 'finance', 'marketing', 'sales',
    'operations', 'strategy', 'digital transformation', 'analytics', 'automation',
    'cloud', 'security', 'data', 'AI', 'machine learning'
  ];
  
  const profileLower = userProfile.toLowerCase();
  const foundExpertise = expertiseKeywords.filter(keyword => 
    profileLower.includes(keyword)
  );
  
  return foundExpertise.length > 0 ? foundExpertise.slice(0, 3).join(', ') : 'business solutions';
}

/**
 * Infer industry from company and role information
 */
function inferIndustryFromCompany(company: string, role: string): string {
  if (!company || company === 'Blank') {
    return inferIndustryFromRole(role);
  }
  
  const companyLower = company.toLowerCase();
  const roleLower = (role || '').toLowerCase();
  
  // Financial services
  if (companyLower.includes('bank') || companyLower.includes('financial') || 
      companyLower.includes('capital') || companyLower.includes('investment') ||
      companyLower.includes('credit') || companyLower.includes('insurance')) {
    return 'financial services';
  }
  
  // Technology
  if (companyLower.includes('tech') || companyLower.includes('software') ||
      companyLower.includes('systems') || companyLower.includes('digital') ||
      roleLower.includes('engineer') || roleLower.includes('developer')) {
    return 'technology';
  }
  
  // Healthcare
  if (companyLower.includes('health') || companyLower.includes('medical') ||
      companyLower.includes('pharma') || companyLower.includes('hospital')) {
    return 'healthcare';
  }
  
  // Manufacturing
  if (companyLower.includes('manufacturing') || companyLower.includes('industrial') ||
      companyLower.includes('automotive') || companyLower.includes('aerospace')) {
    return 'manufacturing';
  }
  
  // Retail
  if (companyLower.includes('retail') || companyLower.includes('consumer') ||
      companyLower.includes('commerce') || companyLower.includes('store')) {
    return 'retail';
  }
  
  return 'business services';
}

/**
 * Infer industry from role when company info is limited
 */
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

/**
 * Infer company size from company name and other indicators
 */
function inferCompanySize(company: string): string {
  if (!company || company === 'Blank') return 'mid-market';
  
  const companyLower = company.toLowerCase();
  
  // Large enterprise indicators
  const largeCompanyIndicators = [
    'bank', 'financial', 'corporation', 'international', 'global',
    'group', 'holdings', 'systems', 'solutions', 'technologies'
  ];
  
  if (largeCompanyIndicators.some(indicator => companyLower.includes(indicator))) {
    return 'enterprise-level';
  }
  
  // Small business indicators
  if (companyLower.includes('llc') || companyLower.includes('consulting') ||
      companyLower.includes('services') || companyLower.includes('partners')) {
    return 'small to mid-market';
  }
  
  return 'mid-market';
}

/**
 * Get current industry trends
 */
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

/**
 * Get industry-specific challenges
 */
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

/**
 * Get decision areas based on role
 */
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

/**
 * Get relevant solutions based on industry and role
 */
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

/**
 * Generate value proposition based on context
 */
function generateValueProposition(industry: string, role: string, userExpertise: string): string {
  return `Our proven expertise in ${userExpertise} directly addresses the critical challenges facing ${industry} organizations today. We've helped similar companies achieve measurable improvements in operational efficiency, cost reduction, and competitive positioning.`;
}

/**
 * Get influence areas based on role
 */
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

/**
 * Get specific solutions for industry
 */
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

/**
 * Generate urgency factors for industry
 */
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