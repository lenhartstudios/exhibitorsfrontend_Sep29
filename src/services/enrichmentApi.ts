import { Contact } from '../types';

const ENRICHMENT_API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/contacts/enrich';

interface EnrichmentRequest {
  contacts: Array<{
    name: string;
    email: string;
    company: string;
    role: string;
    profile: string;
    notes: string;
    [key: string]: any; // Additional fields from spreadsheet
  }>;
  userProfile: string;
  userCompanyProfile: string;
}

interface EnrichmentResponse {
  data: Array<{
    contactId: string;
    research: string;
    enrichedNote: string;
  }>;
}

/**
 * Enrich contacts with research and enhanced notes
 */
export async function enrichContacts(
  contacts: Contact[],
  userProfile: string,
  userCompanyProfile: string
): Promise<Array<{ contactId: string; research: string; enrichedNote: string }>> {
  console.log('Enrichment API Configuration:', {
    endpoint: ENRICHMENT_API_ENDPOINT,
    contactCount: contacts.length,
    environment: import.meta.env.MODE
  });

  try {
    console.log('Sending enrichment request to API...');
    
    // Prepare contacts data for enrichment
    const enrichmentContacts = contacts.map(contact => ({
      name: contact.name,
      email: contact.email,
      company: contact.company,
      role: contact.role,
      profile: contact.profile,
      notes: contact.notes,
      // Include all additional fields from the original spreadsheet
      ...Object.keys(contact).reduce((acc, key) => {
        if (!['id', 'name', 'email', 'company', 'role', 'profile', 'notes', 'firstName', 'lastName', 'originalRecords', 'mergedFrom'].includes(key)) {
          acc[key] = contact[key];
        }
        return acc;
      }, {} as Record<string, any>)
    }));

    const requestBody: EnrichmentRequest = {
      contacts: enrichmentContacts,
      userProfile,
      userCompanyProfile
    };

    console.log('Enrichment request body:', requestBody);
    
    // Create FormData for the request
    const formData = new FormData();
    formData.append('contacts', JSON.stringify(requestBody.contacts));
    formData.append('userProfile', requestBody.userProfile);
    formData.append('userCompanyProfile', requestBody.userCompanyProfile);

    console.log('Sending enrichment request as FormData...');
    
    const response = await fetch(ENRICHMENT_API_ENDPOINT, {
      method: 'POST',
      body: formData,
    });

    console.log('Enrichment API Response:', {
      status: response.status,
      statusText: response.statusText,
      type: response.type,
      headers: Object.fromEntries(response.headers.entries())
    });

    // Handle opaque response (no-cors mode)
    if (response.type === 'opaque') {
      console.log('Received opaque response (no-cors mode) - generating fallback enrichment');
      
      // Generate fallback enrichment data
      return contacts.map(contact => ({
        contactId: contact.id,
        research: generateFallbackResearch(contact),
        enrichedNote: generateFallbackEnrichedNote(contact, userProfile, userCompanyProfile)
      }));
    }

    // Handle normal response
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error('Enrichment API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData
      });
      
      throw new Error(
        `Enrichment API Error: ${response.status} ${errorData?.message || response.statusText}`
      );
    }

    const data = (await response.json()) as EnrichmentResponse;
    
    // Validate response
    if (!data?.data || !Array.isArray(data.data)) {
      console.error('Invalid Enrichment API Response:', data);
      throw new Error('API returned an invalid response: Missing enrichment data');
    }
    
    console.log('Enrichment API Success:', {
      enrichedCount: data.data.length,
      preview: data.data[0]
    });
    
    // Map response back to contact IDs
    return data.data.map((item, index) => ({
      contactId: contacts[index]?.id || item.contactId,
      research: item.research,
      enrichedNote: item.enrichedNote
    }));
    
  } catch (error) {
    console.error('Enrichment API Request Failed:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    // Provide fallback enrichment if the API fails
    console.log('Generating fallback enrichment data...');
    return contacts.map(contact => ({
      contactId: contact.id,
      research: generateFallbackResearch(contact),
      enrichedNote: generateFallbackEnrichedNote(contact, userProfile, userCompanyProfile)
    }));
  }
}

/**
 * Generate fallback research when API is unavailable
 */
function generateFallbackResearch(contact: Contact): string {
  const companyInfo = contact.company && contact.company !== 'Blank' 
    ? `${contact.company} is a company in the ${inferIndustryFromRole(contact.role)} sector.` 
    : '';
  
  const roleInfo = contact.role && contact.role !== 'Blank'
    ? `${contact.name} holds the position of ${contact.role}, indicating expertise in ${inferExpertiseFromRole(contact.role)}.`
    : '';
  
  const profileInfo = contact.profile && contact.profile !== 'Blank'
    ? `Based on their profile: ${contact.profile.substring(0, 200)}${contact.profile.length > 200 ? '...' : ''}`
    : '';

  return `Research: ${companyInfo} ${roleInfo} ${profileInfo}`.trim() || 
    'Research: Limited public information available. Consider reaching out for more details about their current initiatives and challenges.';
}

/**
 * Generate fallback enriched note when API is unavailable
 */
function generateFallbackEnrichedNote(contact: Contact, userProfile: string, userCompanyProfile: string): string {
  const originalNotes = contact.notes && contact.notes !== 'Blank' ? contact.notes : '';
  const userCompany = userCompanyProfile.split('.')[0] || 'our company';
  const contactRole = contact.role && contact.role !== 'Blank' ? contact.role : 'decision maker';
  const contactCompany = contact.company && contact.company !== 'Blank' ? contact.company : 'their organization';
  
  return `Sales Opportunity Summary: ${contact.name}, ${contactRole} at ${contactCompany}, represents a strategic opportunity for ${userCompany}. Given their position and the current market landscape, there are potential synergies in areas of mutual interest.

${originalNotes ? `Context: ${originalNotes}` : 'This contact would benefit from a personalized approach highlighting our value proposition and understanding their specific business challenges.'} The timing appears favorable for initial outreach to explore collaboration opportunities.

Note: This is a fallback enrichment generated due to API limitations. For comprehensive research and enhanced notes, please ensure API connectivity.`;
}

/**
 * Infer industry from role
 */
function inferIndustryFromRole(role: string): string {
  if (!role || role === 'Blank') return 'business';
  
  const roleLower = role.toLowerCase();
  if (roleLower.includes('tech') || roleLower.includes('engineer') || roleLower.includes('developer')) return 'technology';
  if (roleLower.includes('finance') || roleLower.includes('accounting') || roleLower.includes('treasury')) return 'financial services';
  if (roleLower.includes('marketing') || roleLower.includes('sales') || roleLower.includes('business development')) return 'sales and marketing';
  if (roleLower.includes('operations') || roleLower.includes('supply') || roleLower.includes('logistics')) return 'operations';
  if (roleLower.includes('hr') || roleLower.includes('human resources') || roleLower.includes('people')) return 'human resources';
  
  return 'business';
}

/**
 * Infer expertise from role
 */
function inferExpertiseFromRole(role: string): string {
  if (!role || role === 'Blank') return 'business operations';
  
  const roleLower = role.toLowerCase();
  if (roleLower.includes('senior') || roleLower.includes('director') || roleLower.includes('vp') || roleLower.includes('chief')) return 'strategic leadership and decision-making';
  if (roleLower.includes('analyst') || roleLower.includes('research')) return 'data analysis and research';
  if (roleLower.includes('manager') || roleLower.includes('lead')) return 'team management and project execution';
  if (roleLower.includes('specialist') || roleLower.includes('expert')) return 'specialized domain knowledge';
  
  return 'their functional area';
}