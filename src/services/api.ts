import { EmailGenerationParams } from '../types';

const API_ENDPOINT = '/api/v1/emails/generate';
const BASE_URL = 'https://api.exhibitors.ai'

// Use proxy path in development, full URL in production
const getApiUrl = () => {
  if (import.meta.env.DEV) {
    // In development, use the proxy path configured in vite.config.ts
    return BASE_URL + API_ENDPOINT;
  } else {
    // In production, use the full external URL
    return BASE_URL + API_ENDPOINT;
  }
};

interface ApiResponse {
  data: {
    prospectName: string;
    prospectEmail: string;
    prospectCompany: string;
    prospectRole: string;
    prospectProfile: string;
    prospectNotes: string;
    subject: string;
    body: string;  // Changed from EmailBody to body to match API response
  };
}

/**
 * Generate an email using the Exhibitors AI API
 */
export async function generateEmail(params: EmailGenerationParams): Promise<string> {
  const apiUrl = getApiUrl();
  
  console.log('API Configuration:', {
    endpoint: apiUrl,
    environment: import.meta.env.MODE,
    isDev: import.meta.env.DEV
  });

  try {
    console.log('Sending request to API...');
    
    // Build request body with all parameters, including optional ones
    const requestBody: any = {
      userCompanyProfile: params.userCompanyProfile,
      userProfile: params.userProfile,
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

    console.log('Request body:', requestBody);
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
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
      
      throw new Error(
        `API Error: ${response.status} ${errorData?.message || response.statusText}`
      );
    }

    const data = (await response.json()) as ApiResponse;
    
    // Validate that we received a valid email body
    if (!data?.data?.body) {  // Changed from EmailBody to body
      console.error('Invalid API Response:', {
        received: data
      });
      throw new Error('API returned an invalid response: Missing email body');
    }
    
    console.log('API Success:', {
      emailLength: data.data.body.length,  // Changed from EmailBody to body
      preview: data.data.body.substring(0, 100) + '...'  // Changed from EmailBody to body
    });
    
    return data.data.body;  // Changed from EmailBody to body
  } catch (error) {
    console.error('API Request Failed:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    throw new Error(`Failed to generate email: ${error.message}`);
  }
}