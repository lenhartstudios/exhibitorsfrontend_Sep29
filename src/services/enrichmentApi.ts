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
  // Return only the raw API response
  return websiteSummary;
}

/**
 * Generate enhanced notes from website summary
 */
function generateEnhancedNotesFromSummary(
  contact: Contact,
  websiteSummary: string,
  config: EnrichmentConfig
): string {
  // Return only the raw API response
  return websiteSummary;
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