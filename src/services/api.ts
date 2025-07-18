import { EmailGenerationParams } from '../types';

const API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/emails/generate';

interface ApiResponse {
  data: {
    prospectName: string;
    prospectEmail: string;
    prospectCompany: string;
    prospectRole: string;
    prospectProfile: string;
    prospectNotes: string;
    subject: string;
    body: string;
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
    
    // Build request body with all parameters, including optional ones
    const requestBody: any = {
      userCompanyProfile: params.userCompanyProfile,
      userProfile: params.userProfile,
      userCallToAction: params.userCallToAction,
      userCalendarLink: params.userCalendarLink,
      prospectName: params.prospectName,
      prospectProfile: params.prospectProfile,
      prospectCompany: params.prospectCompany,
      prospectEmail: params.prospectEmail,
      prospectNotes: params.prospectNotes,
      prospectRole: params.prospectRole,
    };

    // Conditionally include optional parameters if they exist
    if (params.tradeShowName) {
      requestBody.tradeShowName = params.tradeShowName;
    }
    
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
    Object.keys(requestBody).forEach(key => {
      const value = requestBody[key];
      if (Array.isArray(value)) {
        formData.append(key, value.join(','));
      } else {
        formData.append(key, String(value));
      }
    });

    console.log('Sending FormData to:', API_ENDPOINT);
    
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      body: formData, // Send as FormData instead of JSON
    });

    console.log('API Response:', {
      status: response.status,
      statusText: response.statusText,
      type: response.type,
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
    if (!data?.data?.body) {
      console.error('Invalid API Response:', {
        received: data
      });
      throw new Error('API returned an invalid response: Missing email body');
    }
    
    console.log('API Success:', {
      emailLength: data.data.body.length,
      preview: data.data.body.substring(0, 100) + '...'
    });
    
    return data.data.body;
  } catch (error) {
    console.error('API Request Failed:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    // Provide a fallback email if the API fails
    console.log('Generating fallback email...');
    
    const fallbackEmail = `Dear ${params.prospectName},

I hope this email finds you well. I'm reaching out from ${params.userCompanyProfile.split('.')[0] || 'our company'} regarding potential collaboration opportunities.

Based on your role as ${params.prospectRole} at ${params.prospectCompany}, I believe there could be valuable synergies between our organizations.

${params.prospectProfile ? `I noticed your background in ${params.prospectProfile.substring(0, 100)}...` : ''}

${params.prospectNotes ? `Additional context: ${params.prospectNotes.substring(0, 100)}...` : ''}

${params.userCallToAction || "I'd love to schedule a brief call to discuss how we might work together."}

${params.userCalendarLink ? `You can book a convenient time here: ${params.userCalendarLink}` : ''}

Best regards,
${params.userProfile.split('.')[0] || 'Your Name'}

---
Note: This is a fallback email generated due to API connectivity issues. Please check your network connection and API configuration.`;

    return fallbackEmail;
  }
}