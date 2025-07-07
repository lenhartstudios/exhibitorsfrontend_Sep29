import { Contact } from '../../types';
import { generateContactHistorySummary } from '../../utils/contactHistoryUtils';

export interface EnrichmentPromptVariables {
  contactName: string;
  contactEmail: string;
  contactCompany: string;
  contactRole: string;
  contactProfile: string;
  contactNotes: string;
  userProfile: string;
  userCompanyProfile: string;
  userCompanyName: string;
  userExpertise: string;
  emailDomain: string;
  inferredCompanyFromEmail: string;
  companyWebsite: string;
  contactHistorySummary: string;
}

/**
 * Research prompt for gathering company and contact information
 */
export const RESEARCH_PROMPT = `You are a professional business researcher and sales intelligence analyst. Your task is to generate comprehensive research about a business contact and their company to help with B2B sales outreach.

CONTACT INFORMATION:
- Name: {contactName}
- Email: {contactEmail}
- Company: {contactCompany}
- Role: {contactRole}
- Profile: {contactProfile}
- Notes: {contactNotes}

CONTACT HISTORY:
{contactHistorySummary}

RESEARCH METHODOLOGY:
1. Use available information to fill in missing details through intelligent inference
2. If company name is missing, use email domain to identify the organization
3. If company website is available, reference it for company information
4. Cross-reference role and profile information to validate company details
5. Use industry knowledge to fill gaps in company information
6. IMPORTANT: Cite all sources for information obtained from websites, press releases, news, or other external sources

INFORMATION FILLING GUIDELINES:
- Email Domain Analysis: Extract company information from email domain (e.g., @microsoft.com → Microsoft Corporation)
- Company Website Inference: Convert email domain to likely website (e.g., @acme.com → www.acme.com)
- Role-Based Inference: Use job title to infer company size, industry, and structure
- Profile Cross-Reference: Validate and enhance company details using profile information
- Industry Context: Apply industry knowledge to fill reasonable gaps

OUTPUT FORMAT:
Provide a comprehensive research summary in the following structure:

**Company Overview:**
[Brief description of the company, industry, and market position]

**Industry Context:**
[Current industry trends, challenges, and opportunities]

**Recent Developments:**
[Any recent news, initiatives, or changes at the company]

**Role Analysis:**
[Analysis of the contact's role, responsibilities, and decision-making authority]

**Business Challenges:**
[Potential challenges or pain points they might be experiencing]

**Key Insights:**
[Strategic insights that could be valuable for sales outreach]

Keep the research factual, professional, and focused on information that would be valuable for business development purposes. If specific information is not available, provide general industry insights that would be relevant to their role and company type.`;

/**
 * Enhanced sales notes prompt for CEO-focused opportunities
 */
export const ENHANCED_NOTES_PROMPT = `You are an expert sales strategist and business development professional. Your task is to create enhanced sales notes that will help a CEO or senior executive understand the strategic value and sales opportunity with a specific prospect.

PROSPECT INFORMATION:
- Name: {contactName}
- Email: {contactEmail}
- Company: {contactCompany}
- Role: {contactRole}
- Profile: {contactProfile}
- Original Notes: {contactNotes}

CONTACT HISTORY ACROSS LISTS:
{contactHistorySummary}

YOUR COMPANY INFORMATION:
- Company: {userCompanyName}
- Your Profile: {userProfile}
- Company Profile: {userCompanyProfile}
- Expertise Areas: {userExpertise}

TASK INSTRUCTIONS:
Create executive-level sales notes that focus on:
1. Strategic value of this prospect relationship
2. Business case for engagement
3. Timing and urgency factors
4. Recommended approach and positioning
5. Specific value propositions relevant to their industry/role
6. Next steps and action items

OUTPUT FORMAT:
Create enhanced sales notes in this structure:

**Executive Summary:**
[High-level strategic value and opportunity assessment]

**Strategic Value:**
[Why this prospect is valuable and how they align with our business objectives]

**Historical Context Analysis:**
[Analysis of the contact's history across different lists and previous email interactions:
- How does their appearance in multiple lists inform our understanding?
- What can we learn from previous email interactions and responses?
- How should we reference or build upon previous communications?
- What patterns emerge from their engagement history?]

**Enhanced Value Proposition:**
[Based on the connection between notes and research, what specific value can we offer? How do our capabilities address both the noted needs/interests and the research-revealed opportunities?]

**Market Timing:**
[Why now is the right time to engage, urgency factors, market conditions]

**Recommended Approach:**
[Strategic positioning, key messages, and engagement strategy]

**Value Proposition:**
[Specific benefits and solutions relevant to their role and industry]

**Next Steps:**
[Concrete action items and recommended follow-up approach]

Write from the perspective of a senior sales professional briefing a CEO. Focus on strategic value, business impact, and competitive advantage rather than product features. Be concise but comprehensive, and ensure all recommendations are actionable.`;

/**
 * Generate prompt with variables substituted
 */
export function generatePrompt(template: string, variables: EnrichmentPromptVariables): string {
  let prompt = template;

  // Replace all variables in the template
  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{${key}}`;
    prompt = prompt.replace(new RegExp(placeholder, 'g'), value || 'Not provided');
  });

  return prompt;
}

/**
 * Extract variables from contact and user data
 */
export function extractPromptVariables(
  contact: Contact,
  userProfile: string,
  userCompanyProfile: string,
  allLists?: any[],
  allEmails?: Record<string, any>,
): EnrichmentPromptVariables {
  // Extract company name from user company profile
  const userCompanyName = extractCompanyName(userCompanyProfile);

  // Extract expertise from user profile
  const userExpertise = extractExpertise(userProfile);

  // Extract email domain and infer company information
  const emailDomain = extractEmailDomain(contact.email);
  const inferredCompanyFromEmail = inferCompanyFromEmailDomain(emailDomain);
  const companyWebsite = inferCompanyWebsite(emailDomain);

  // Generate contact history summary
  const contactHistorySummary = contact.contactHistory
    ? generateContactHistorySummary(contact.contactHistory)
    : 'No previous contact history found in the system.';

  return {
    contactName: contact.name || 'Not provided',
    contactEmail: contact.email || 'Not provided',
    contactCompany: contact.company && contact.company !== 'Blank' ? contact.company : 'Not provided',
    contactRole: contact.role && contact.role !== 'Blank' ? contact.role : 'Not provided',
    contactProfile: contact.profile && contact.profile !== 'Blank' ? contact.profile : 'Not provided',
    contactNotes: contact.notes && contact.notes !== 'Blank' ? contact.notes : 'Not provided',
    userProfile: userProfile || 'Not provided',
    userCompanyProfile: userCompanyProfile || 'Not provided',
    userCompanyName,
    userExpertise,
    emailDomain,
    inferredCompanyFromEmail,
    companyWebsite,
    contactHistorySummary,
  };
}

/**
 * Extract company name from user company profile
 */
function extractCompanyName(userCompanyProfile: string): string {
  if (!userCompanyProfile) return 'our company';

  const sentences = userCompanyProfile.split('.');
  const firstSentence = sentences[0] || userCompanyProfile;

  // Look for company indicators
  const companyIndicators = ['company', 'corporation', 'inc', 'llc', 'ltd', 'we are', "we're"];
  const words = firstSentence.toLowerCase().split(' ');

  for (let i = 0; i < words.length; i++) {
    if (companyIndicators.some((indicator) => words[i].includes(indicator))) {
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
    'technology',
    'software',
    'consulting',
    'finance',
    'marketing',
    'sales',
    'operations',
    'strategy',
    'digital transformation',
    'analytics',
    'automation',
    'cloud',
    'security',
    'data',
    'AI',
    'machine learning',
  ];

  const profileLower = userProfile.toLowerCase();
  const foundExpertise = expertiseKeywords.filter((keyword) => profileLower.includes(keyword));

  return foundExpertise.length > 0 ? foundExpertise.slice(0, 3).join(', ') : 'business solutions';
}
