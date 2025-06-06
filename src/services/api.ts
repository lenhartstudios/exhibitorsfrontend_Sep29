import { EmailGenerationParams } from '../types';

const API_ENDPOINT = '/api/api/v1/emails/generate';

interface ApiResponse {
  data: {
    prospectName: string;
    prospectEmail: string;
    prospectCompany: string;
    prospectRole: string;
    prospectProfile: string;
    prospectNotes: string;
    EmailBody: string;
  };
}

/**
 * Generate an email using the Exhibitors AI API
 */
export async function generateEmail(params: EmailGenerationParams): Promise<string> {
  console.log('API Configuration:', {
    endpoint: API_ENDPOINT,
    environment: import.meta.env.MODE
  });

  try {
    console.log('Sending request to API...');
    
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userCompanyProfile: params.userCompanyProfile,
        userProfile: params.userProfile,
        prospectName: params.prospectName,
        prospectProfile: params.prospectProfile,
        prospectCompany: params.prospectCompany,
        prospectEmail: params.prospectEmail,
        prospectNotes: params.prospectNotes,
        prospectRole: params.prospectRole,
      }),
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
    if (!data?.data?.EmailBody) {
      console.error('Invalid API Response:', {
        received: data
      });
      throw new Error('API returned an invalid response: Missing email body');
    }
    
    console.log('API Success:', {
      emailLength: data.data.EmailBody.length,
      preview: data.data.EmailBody.substring(0, 100) + '...'
    });
    
    return data.data.EmailBody;
  } catch (error) {
    console.error('API Request Failed:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    throw new Error(`Failed to generate email: ${error.message}`);
  }
}