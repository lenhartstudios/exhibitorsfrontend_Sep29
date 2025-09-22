import { EmailGenerationParams, Contact, GenerateEmailApiResponse } from '../types';

const GENERATE_EMAIL_API_ENDPOINT = 'https://api-staging.exhibitors.ai/api/v1/emails/generate';
const NORMALIZE_ROW_API_ENDPOINT = 'https://api-staging.exhibitors.ai/api/v1/csv/normalize';

/**
 * Normalize contact data fields
 */
export async function normalizeContact(contact: Contact, token?: string): Promise<Contact> {
  console.log('+++++ Normalizing contact: +++++', Object.entries(contact));

  try {
    const contactId = contact.id;
    const csvHeaders: string[] = [];
    const row: string[] = [];

    for (const [key, value] of Object.entries(contact)) {
      if (key === 'id') continue; // skip the id field
      csvHeaders.push(key);
      row.push(value);
    }

    // Create FormData
    const formData = new FormData();
    formData.append('headers', csvHeaders.join(','));
    formData.append('row', row.join(','));

    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(NORMALIZE_ROW_API_ENDPOINT, {
      method: 'POST',
      headers,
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

    console.log('+++++ Normalized contact +++++ :', normalizedContact);
    return normalizedContact;
  } catch (error) {
    // Handle network errors and other exceptions
    if (error instanceof TypeError) {
      // Network errors often manifest as TypeError
      throw new Error(`Network error while normalizing contact: ${error.message}`);
    } else if (error instanceof Error) {
      // Re-throw existing Error objects
      throw error;
    } else {
      // Handle any other type of error (like ProgressEvent)
      throw new Error('Failed to normalize contact due to network or server error');
    }
  }
}

/**
 * Generate an email using the Exhibitors AI API
 */
// export async function generateEmail(params: EmailGenerationParams, token?: string): Promise<GenerateEmailApiResponse> {
export async function generateEmail(params: EmailGenerationParams, token?: string): Promise<GenerateEmailApiResponse> {
  console.log('@@@@@ Generating email: @@@@@');
  console.log('API Configuration:', {
    endpoint: GENERATE_EMAIL_API_ENDPOINT,
    environment: import.meta.env.MODE,
  });

  const MAX_RETRIES = 3;
  const RETRY_DELAY = 1000; // 1 second

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    // Build request body with all parameters, including optional ones
    const requestBody: EmailGenerationParams = {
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

    if (params.selectedGreeting) {
      requestBody.selectedGreeting = params.selectedGreeting;
    }

    if (params.selectedCallToAction) {
      requestBody.selectedCallToAction = params.selectedCallToAction;
    }

    console.log('Email generation request body:', requestBody);

    // Create FormData instead of JSON
    const formData = new FormData();
    Object.keys(requestBody).forEach((key) => {
      const value = requestBody[key as keyof EmailGenerationParams];
      if (Array.isArray(value)) {
        formData.append(key, value.join(','));
      } else {
        formData.append(key, String(value));
      }
    });

    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(GENERATE_EMAIL_API_ENDPOINT, {
      method: 'POST',
      headers,
      body: formData,
    });

    console.log('Email generation API Response:', {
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
      const errorMessage = 'An email generation error occurred, please try again';
      return { data: { subject: '', body: errorMessage } };
    }

    // This code will only run if CORS is properly configured
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error('Email generation API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });

      throw new Error(`API Error: ${response.status} ${errorData?.message || response.statusText}`);
    }

    const data = await response.json();

    // Validate that we received a valid email body
    if (!data.data?.body) {
      console.error('Invalid email generation API Response:', data);
      throw new Error('Invalid email generation API Response');
    }

    console.log('Email generation API Success:', {
      emailLength: data.data.body.length,
      subject: data.data.subject,
      body: data.data.body,
    });

    return data;
  } catch (error) {
    console.error('Email generation failed:', error);
    throw error;
  }
}
