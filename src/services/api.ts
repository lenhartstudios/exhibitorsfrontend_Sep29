import { EmailGenerationParams } from '../types';

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT || 'https://api.exhibitors.ai/api/v1/emails/generate';
const API_KEY = import.meta.env.VITE_API_KEY;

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
  console.log('Generating email with params:', params);
  console.log('API Endpoint:', API_ENDPOINT);
  console.log('Using API Key:', API_KEY ? 'Yes' : 'No');

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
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

    console.log('API Response Status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error('API Error Response:', errorData);
      throw new Error(
        `Failed to generate email: ${response.status} ${
          errorData?.message || response.statusText
        }`
      );
    }

    const data = (await response.json()) as ApiResponse;
    console.log('API Response Data:', data);
    return data.data.EmailBody;
  } catch (error) {
    console.error('Error generating email:', error);
    throw error;
  }
}

/**
 * Mock API call for development/testing
 */
export async function mockGenerateEmail(params: EmailGenerationParams): Promise<string> {
  console.log('Using mock email generation with params:', params);
  
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  const { prospectName, prospectCompany, tone = 'Formal' } = params;
  
  // Generate different email templates based on tone
  let emailContent = '';
  
  if (tone === 'Formal') {
    emailContent = `Subject: Following Up from TradeShow\n\nDear ${prospectName},\n\nI hope this email finds you well. I recently came across ${prospectCompany} and was impressed by your work. I believe our company could provide significant value to your operations.\n\nWould you be available for a brief call next week to discuss potential collaboration opportunities?\n\nBest regards,\nSales Team`;
  } else if (tone === 'Casual') {
    emailContent = `Subject: Quick Follow-up\n\nHi ${prospectName}!\n\nI was checking out ${prospectCompany} the other day and thought your work was pretty awesome. I think we might have some cool ways to work together.\n\nWant to jump on a quick call sometime next week to chat about it?\n\nCheers,\nSales Team`;
  } else if (tone === 'Pirate') {
    emailContent = `Subject: Ahoy from TradeShow\n\nAhoy ${prospectName}!\n\nShiver me timbers! I spotted yer fine vessel ${prospectCompany} on the high seas and was mighty impressed with yer plunder! Our treasure could be combined for even greater bounty.\n\nWould ye be willin' to parley by phone next week to discuss joinin' forces?\n\nYarr!\nCapt. Sales Team`;
  }
  
  console.log('Generated mock email:', emailContent);
  return emailContent;
}