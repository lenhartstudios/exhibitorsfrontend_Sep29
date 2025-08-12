import { EmailGenerationParams, Contact, GenerateEmailApiResponse } from '../types';
import { enrichContacts } from './enrichmentApi';

const GENERATE_EMAIL_API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/emails/generate';
const NORMALIZE_ROW_API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/csv/normalize';

/**
 * Normalize contact data fields
 */
export async function normalizeContact(contact: Contact): Promise<Contact> {
  console.log('************ Normalizing contact:', Object.entries(contact));

  const contactId = contact.id;
  const headers: string[] = [];
  const row: string[] = [];

  for (const [key, value] of Object.entries(contact)) {
    if (key === 'id') continue; // skip the id field
    headers.push(key);
    row.push(value);
  }

  // Create FormData
  const formData = new FormData();
  formData.append('headers', headers.join(','));
  formData.append('row', row.join(','));

  const response = await fetch(NORMALIZE_ROW_API_ENDPOINT, {
    method: 'POST',
    body: formData, // Send as FormData instead of JSON
  });

  if (!response.ok) throw new Error('Failed to normalize contact: ' + row);

  const data = await response.json();
  // Create contact object with required fields for email generation
  const normalizedContact: Contact = {
    id: contactId,
    name: data.prospectName,
    email: data.prospectEmail,
    company: data.prospectCompany,
    role: data.prospectRole,
    profile: data.prospectProfile,
    notes: data.prospectNotes,
  };

  console.log('Normalized contact:', normalizedContact);
  return normalizedContact;
}

/**
 * Generate an email using the Exhibitors AI API
 */
export async function generateEmail(params: EmailGenerationParams): Promise<GenerateEmailApiResponse> {
  console.log('************ Generating email:');
  console.log('API Configuration:', {
    endpoint: GENERATE_EMAIL_API_ENDPOINT,
    environment: import.meta.env.MODE,
  });

  try {
    console.log('Sending request to Generate EmailAPI...');

    // Build request body with all parameters, including optional ones
    const requestBody: any = {
      userCompanyProfile: params.userCompanyProfile,
      userProfile: params.userProfile,
      tradeshowName: params.tradeshowName,
      prospectName: params.prospectName,
      prospectProfile: params.prospectProfile,
      prospectCompany: params.prospectCompany,
      prospectEmail: params.prospectEmail,
      prospectNotes: params.prospectNotes,
      prospectRole: params.prospectRole,
    };

    // Conditionally include optional parameters if they exist
    if (params.tone) {
      requestBody.tone = params.tone;
    }

    if (params.phrasesToInclude && params.phrasesToInclude.length > 0) {
      requestBody.phrasesToInclude = params.phrasesToInclude;
    }

    if (params.phrasesToExclude && params.phrasesToExclude.length > 0) {
      requestBody.phrasesToExclude = params.phrasesToExclude;
    }

    console.log('Request body (raw object):', requestBody);

    // Create FormData instead of JSON
    const formData = new FormData();
    Object.keys(requestBody).forEach((key) => {
      const value = requestBody[key];
      if (Array.isArray(value)) {
        formData.append(key, value.join(','));
      } else {
        formData.append(key, String(value));
      }
    });

    console.log('Sending FormData to:', GENERATE_EMAIL_API_ENDPOINT);

    const response = await fetch(GENERATE_EMAIL_API_ENDPOINT, {
      method: 'POST',
      //mode: 'no-cors', // This bypasses CORS restrictions
      body: formData, // Send as FormData instead of JSON
    });

    console.log('API Response:', {
      status: response.status,
      statusText: response.statusText,
      type: response.type,
      headers: Object.fromEntries(response.headers.entries()),
    });

    // Note: With no-cors mode, we can't read the response body or check status
    // The response will be opaque, so we need to handle this differently
    if (response.type === 'opaque') {
      console.log('Received opaque response (no-cors mode)');

      // Since we can't read the actual response with no-cors mode,
      // we'll return a placeholder response for now
      // In a real implementation, you'd need to use a proxy or have the API support CORS
      const dummySubject = 'Dummy Subject';
      const dummyBody = 'Dummy Body';
      //       const dummyBody = `Dear ${params.prospectName},

      // I hope this email finds you well. I'm reaching out from ${params.userCompanyProfile.split('.')[0] || 'our company'} regarding potential collaboration opportunities.

      // Based on your role as ${params.prospectRole} at ${params.prospectCompany}, I believe there could be valuable synergies between our organizations.

      // ${params.prospectProfile ? `I noticed your background in ${params.prospectProfile.substring(0, 100)}...` : ''}

      // I'd love to schedule a brief call to discuss how we might work together.

      // Best regards,
      // ${params.userProfile.split('.')[0] || 'Your Name'}

      // ---
      // Note: This is a fallback email generated due to CORS restrictions. For full API functionality, please configure proper CORS headers or use a proxy server.`;
      return { data: { subject: dummySubject, body: dummyBody } };
    }

    // This code will only run if CORS is properly configured
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error('API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });

      throw new Error(`API Error: ${response.status} ${errorData?.message || response.statusText}`);
    }

    const data = (await response.json()) as GenerateEmailApiResponse;

    // Validate that we received a valid email body
    if (!data?.data?.body) {
      console.error('Invalid API Response:', data);
      throw new Error('API returned an invalid response: Missing email body');
    }

    console.log('API Success:', {
      emailLength: data.data.body.length,
      subject: data.data.subject,
      body: data.data.body,
    });

    return data;
  } catch (error) {
    console.error('API Request Failed:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });

    // Provide a fallback email if the API fails
    console.log('Generating fallback email...');
    const dummySubject = 'Dummy Subject';
    const dummyBody = 'Dummy Body';
    //     const dummyBody = `Dear ${params.prospectName},

    // I hope this email finds you well. I'm reaching out from ${params.userCompanyProfile.split('.')[0] || 'our company'} regarding potential collaboration opportunities.

    // Based on your role as ${params.prospectRole} at ${params.prospectCompany}, I believe there could be valuable synergies between our organizations.

    // ${params.prospectProfile ? `I noticed your background in ${params.prospectProfile.substring(0, 100)}...` : ''}

    // ${params.prospectNotes ? `Additional context: ${params.prospectNotes.substring(0, 100)}...` : ''}

    // I'd love to schedule a brief call to discuss how we might work together.

    // Best regards,
    // ${params.userProfile.split('.')[0] || 'Your Name'}

    // ---
    // Note: This is a fallback email generated due to API connectivity issues. Please check your network connection and API configuration.`;
    return { data: { subject: dummySubject, body: dummyBody } };
  }
}
