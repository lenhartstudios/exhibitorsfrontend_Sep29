import { Contact } from '../types';

export interface EnrichmentConfig {
  userProfile: string;
  userCompanyProfile: string;
  userCallToAction?: string;
  userCalendarLink?: string;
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

  const enrichmentResults: EnrichmentResult[] = [];
  
  for (let i = 0; i < contacts.length; i++) {
    const contact = contacts[i];
    
    console.log(`Enriching contact ${i + 1}/${contacts.length}: ${contact.name}`);
    
    // Extract company website from contact data
    const companyWebsite = getCompanyWebsite(contact);
    
    if (!companyWebsite || companyWebsite === 'No website available') {
      throw new Error(`No website available for ${contact.name}. Cannot proceed with enrichment without a valid company website.`);
    }

    try {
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
      
    } catch (error) {
      console.error(`Error enriching contact ${contact.name}:`, error);
      throw new Error(`Failed to enrich ${contact.name}: ${error.message}`);
    }
    
    // Report progress
    if (onProgress) {
      onProgress(((i + 1) / contacts.length) * 100);
    }
    
    // Add delay between requests to respect rate limits
    if (i < contacts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  console.log('Contact enrichment completed successfully:', {
    enrichedCount: enrichmentResults.length,
    totalContacts: contacts.length
  });
  
  return enrichmentResults;
}

/**
 * Get website summary from the API
 */
async function getWebsiteSummary(websiteUrl: string): Promise<string> {
  const API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/website/summarize';
  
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
  
  console.log('API Response:', {
    status: response.status,
    statusText: response.statusText,
    headers: Object.fromEntries(response.headers.entries())
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    console.error('API Error:', {
      status: response.status,
      statusText: response.statusText,
      error: errorData
    });
    
    throw new Error(`Website summarization API failed: ${response.status} ${response.statusText}${errorData?.message ? ` - ${errorData.message}` : ''}`);
  }
  
  const data: WebsiteSummaryResponse = await response.json();
  
  if (data.error) {
    throw new Error(`Website summarization API returned error: ${data.error}`);
  }
  
  if (!data.summary) {
    throw new Error('Website summarization API returned empty summary');
  }
  
  console.log('Website summary received:', {
    url: websiteUrl,
    summaryLength: data.summary.length,
    preview: data.summary.substring(0, 200) + '...'
  });
  
  return data.summary;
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
 * Extract email domain from email address
 */
function extractEmailDomain(email: string): string {
  if (!email || email === 'Blank' || !email.includes('@')) {
    return 'Not available';
  }
  
  const domain = email.split('@')[1];
  return domain || 'Not available';
}

/**
 * Extract company name from user company profile
 */
function extractCompanyName(userCompanyProfile: string): string {
  if (!userCompanyProfile) return 'our company';
  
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
  
  return 'our company';
}

/**
 * Extract expertise from user profile
 */
function extractExpertise(userProfile: string): string {
  if (!userProfile) return 'business solutions';
  
  const expertiseKeywords = [
    'technology', 'software', 'consulting', 'finance', 'marketing', 'sales',
    'operations', 'strategy', 'digital transformation', 'analytics', 'automation',
    'cloud', 'security', 'data', 'AI', 'machine learning', 'artificial intelligence',
    'cybersecurity', 'fintech', 'healthcare', 'manufacturing', 'retail', 'logistics',
    'supply chain', 'human resources', 'legal', 'compliance', 'risk management'
  ];
  
  const profileLower = userProfile.toLowerCase();
  const foundExpertise = expertiseKeywords.filter(keyword => 
    profileLower.includes(keyword)
  );
  
  return foundExpertise.length > 0 ? foundExpertise.slice(0, 3).join(', ') : 'business solutions';
}