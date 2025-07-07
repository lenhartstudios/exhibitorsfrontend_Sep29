import { Contact } from '../../types';
import { generateContactHistorySummary } from '../utils/contactHistoryUtils';
import { callLLM } from './llm/llmService';

export interface EnrichmentConfig {
  userProfile: string;
  userCompanyProfile: string;
  apiKey?: string;
  model?: string;
}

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
 * Enhanced research prompt that fills in blanks and cites sources
 */
export const RESEARCH_PROMPT = `You are a professional business researcher and sales intelligence analyst with access to social media and web research capabilities. Your task is to generate comprehensive research about a business contact and their company using available information, social media exploration, and intelligent inference to fill in gaps.

CONTACT INFORMATION:
- Name: {contactName}
- Email: {contactEmail}
- Email Domain: {emailDomain}
- Company: {contactCompany}
- Inferred Company from Email: {inferredCompanyFromEmail}
- Potential Company Website: {companyWebsite}
- Role: {contactRole}
- Profile: {contactProfile}
- Notes: {contactNotes}

CONTACT HISTORY:
{contactHistorySummary}

RESEARCH METHODOLOGY:
1. Use available information to fill in missing details through intelligent inference
2. If company name is missing, use email domain to identify the organization
3. If company website is available, explore it for:
   - Social media links (LinkedIn, Facebook, Instagram, Twitter, TikTok, Google Reviews)
   - Company information, leadership, and recent news
   - Product/service offerings and value propositions
4. For each social media platform found, analyze:
   - LinkedIn Company Profile: Extract company size, industry, recent posts, employee connections
   - Facebook Business Page: Company updates, customer engagement, reviews
   - Instagram: Brand presence, company culture, visual content strategy
   - Twitter: Company announcements, thought leadership, customer service
   - TikTok: Brand personality, marketing approach, audience engagement
   - Google Reviews: Customer feedback, service quality, reputation insights
5. LinkedIn Company Profile Deep Dive:
   - Identify other contacts/employees at the company
   - Map organizational structure and key decision makers
   - Analyze company growth, recent hires, and departures
   - Extract insights from company posts and employee activity
6. Cross-reference role and profile information to validate company details
7. Use industry knowledge to fill gaps in company information
8. IMPORTANT: Cite all sources for information obtained from websites, press releases, news, social media, or other external sources

INFORMATION FILLING GUIDELINES:
- Email Domain Analysis: Extract company information from email domain (e.g., @microsoft.com → Microsoft Corporation)
- Company Website Inference: Convert email domain to likely website (e.g., @acme.com → www.acme.com)
- Role-Based Inference: Use job title to infer company size, industry, and structure
- Profile Cross-Reference: Validate and enhance company details using profile information
- Industry Context: Apply industry knowledge to fill reasonable gaps

OUTPUT FORMAT:
Provide a comprehensive research summary with the following structure:

**Contact Summary:**
[Complete contact overview using all available and inferred information]

**Company Analysis:**
[Detailed company information combining provided data with intelligent inference]
*Sources: [List specific sources if external information was referenced, e.g., "Company website (www.example.com)", "LinkedIn company page", "Recent press release dated MM/DD/YYYY"]*

**Social Media Intelligence:**
[Analysis of company's social media presence and insights gathered]
*LinkedIn Company Profile: [Company size, recent posts, key employees identified]*
*Facebook: [Business page insights, customer engagement patterns]*
*Instagram: [Brand presence, company culture insights]*
*Twitter: [Recent announcements, thought leadership content]*
*TikTok: [Brand personality, marketing approach]*
*Google Reviews: [Customer sentiment, service quality feedback]*
*Sources: [Cite specific social media profiles and posts with dates]*

**LinkedIn Company Network:**
[Other contacts and employees identified at the company through LinkedIn]
*Key Personnel: [List other decision makers, their roles, and LinkedIn profiles]*
*Recent Hires: [New employees that might indicate growth or new initiatives]*
*Company Connections: [Mutual connections or relevant network insights]*
*Sources: [LinkedIn company page, employee profiles, company posts]*

**Industry Context:**
[Current industry trends, challenges, and opportunities relevant to their sector]
*Sources: [Cite industry reports, news articles, or market research if referenced]*

**Role & Responsibilities:**
[Analysis of the contact's position, typical responsibilities, and decision-making authority]
*Sources: [Reference job description sources, industry standards, or company organizational charts if available]*

**Recent Developments:**
[Company news, initiatives, funding, partnerships, or significant changes]
*Sources: [Cite specific news articles, press releases, SEC filings, company announcements, social media posts with dates]*

**Business Intelligence:**
[Strategic insights about potential challenges, opportunities, and business priorities]
*Sources: [Reference market analysis, competitor information, or industry reports]*

**Data Completeness Assessment:**
[Summary of information gaps filled through inference and confidence level of inferred data]

**Social Media Strategy Assessment:**
[Analysis of company's digital presence and social media strategy effectiveness]
*Platform Presence: [Which platforms they're active on and engagement levels]*
*Content Strategy: [Types of content shared, posting frequency, audience engagement]*
*Brand Positioning: [How they position themselves across different platforms]*
*Competitive Analysis: [How their social presence compares to industry standards]*

CITATION REQUIREMENTS:
- Always cite sources for external information with format: "Source: [Website/Publication] (Date if available)"
- For social media sources, include platform and post/profile URL when possible
- For LinkedIn profiles, reference specific profiles: "LinkedIn: [Name] - [Title] at [Company]"
- For inferred information, note: "Inferred from: [basis for inference]"
- For general industry knowledge, note: "Based on: Industry standards/Common practices"
- Include website URLs when referencing company websites or specific pages
- Date all news sources and press releases when possible
- For social media posts, include posting date and engagement metrics when available

Keep research factual and clearly distinguish between verified information and intelligent inference. Focus on actionable business intelligence that would be valuable for sales outreach.`;

/**
 * Restructured enhanced sales notes prompt focusing on contact notes relationship
 */
export const ENHANCED_NOTES_PROMPT = `You are an expert sales strategist and business development professional. Your primary task is to analyze the relationship between the research findings and the original contact notes to create strategic sales insights.

PROSPECT INFORMATION:
- Name: {contactName}
- Email: {contactEmail}
- Company: {contactCompany}
- Role: {contactRole}
- Profile: {contactProfile}
- Original Contact Notes: {contactNotes}

CONTACT HISTORY ACROSS LISTS:
{contactHistorySummary}

YOUR COMPANY INFORMATION:
- Company: {userCompanyName}
- Your Profile: {userProfile}
- Company Profile: {userCompanyProfile}
- Expertise Areas: {userExpertise}

ANALYSIS FOCUS:
Your primary objective is to analyze how the research findings relate to and enhance the original contact notes. Create strategic insights that connect the dots between what was noted about this contact and what the research reveals.

OUTPUT FORMAT:
Create enhanced sales notes in this focused structure:

**Strategic Assessment:**
[High-level evaluation of this prospect's value based on the relationship between contact notes and research findings. How do the research insights validate, contradict, or expand upon the original notes?]

**Contact Notes Analysis:**
[Detailed analysis of how research findings relate to the original contact notes:
- Which aspects of the notes are validated by research?
- What new context does research provide for the noted information?
- Are there any contradictions that need clarification?
- What gaps in the original notes does research help fill?]

**Historical Context Analysis:**
[Analysis of the contact's history across different lists and previous email interactions:
- How does their appearance in multiple lists inform our understanding?
- What can we learn from previous email interactions and responses?
- How should we reference or build upon previous communications?
- What patterns emerge from their engagement history?]

**Enhanced Value Proposition:**
[Based on the connection between notes and research, what specific value can we offer? How do our capabilities address both the noted needs/interests and the research-revealed opportunities?]

**Strategic Approach:**
[Recommended engagement strategy that leverages both the original contact insights and research findings. How should we reference the original context while introducing new research-based insights?]

**Action Plan:**
[Specific next steps that build upon both the original contact notes and research findings:
- How to reference the original context in outreach
- Which research insights to highlight
- Recommended conversation starters that connect both sources
- Follow-up strategy that maintains continuity with original notes]

CRITICAL REQUIREMENTS:
- Always reference and build upon the original contact notes
- Explain how research findings enhance or modify the original assessment
- Maintain continuity with any previous interactions or context mentioned in notes
- Focus on actionable insights that sales teams can immediately use
- Ensure recommendations respect the original contact context while leveraging new intelligence

Write from the perspective of a senior sales strategist who understands the importance of maintaining relationship continuity while introducing new strategic insights. Be specific about how to blend original contact context with research findings in actual sales conversations.`;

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
 * Extract variables from contact and user data with enhanced information filling
 */
export function extractPromptVariables(
  contact: Contact,
  userProfile: string,
  userCompanyProfile: string,
  allLists?: any[],
  allEmails?: Record<string, any>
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
    contactHistorySummary
  };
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
 * Infer company name from email domain
 */
function inferCompanyFromEmailDomain(domain: string): string {
  if (!domain || domain === 'Not available') {
    return 'Cannot infer from email';
  }
  
  // Handle common email providers
  const commonProviders = [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
    'icloud.com', 'protonmail.com', 'mail.com', 'yandex.com'
  ];
  
  if (commonProviders.includes(domain.toLowerCase())) {
    return 'Personal email provider (no company domain)';
  }
  
  // Remove common TLDs and subdomains to get company name
  let companyName = domain.toLowerCase();
  
  // Remove www. prefix if present
  companyName = companyName.replace(/^www\./, '');
  
  // Remove common TLDs
  companyName = companyName.replace(/\.(com|org|net|edu|gov|mil|int|co\.uk|co\.jp|de|fr|it|es|au|ca|in|cn|br|ru)$/, '');
  
  // Handle special cases
  const specialCases: Record<string, string> = {
    'microsoft': 'Microsoft Corporation',
    'google': 'Google LLC',
    'apple': 'Apple Inc.',
    'amazon': 'Amazon.com Inc.',
    'facebook': 'Meta Platforms Inc.',
    'linkedin': 'LinkedIn Corporation',
    'salesforce': 'Salesforce Inc.',
    'oracle': 'Oracle Corporation',
    'ibm': 'International Business Machines Corporation',
    'intel': 'Intel Corporation',
    'cisco': 'Cisco Systems Inc.',
    'adobe': 'Adobe Inc.',
    'netflix': 'Netflix Inc.',
    'uber': 'Uber Technologies Inc.',
    'airbnb': 'Airbnb Inc.',
    'spotify': 'Spotify Technology S.A.',
    'zoom': 'Zoom Video Communications Inc.'
  };
  
  if (specialCases[companyName]) {
    return specialCases[companyName];
  }
  
  // Capitalize first letter of each word
  const formattedName = companyName
    .split(/[-_.]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  
  return `${formattedName} (inferred from email domain)`;
}

/**
 * Infer company website from email domain
 */
function inferCompanyWebsite(domain: string): string {
  if (!domain || domain === 'Not available') {
    return 'Cannot determine website';
  }
  
  // Handle common email providers
  const commonProviders = [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
    'icloud.com', 'protonmail.com', 'mail.com', 'yandex.com'
  ];
  
  if (commonProviders.includes(domain.toLowerCase())) {
    return 'Personal email (no company website)';
  }
  
  // For business domains, assume website is www.domain
  return `www.${domain} (inferred from email domain)`;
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

/**
 * Enrich contacts with AI-generated research and enhanced notes
 */
export async function enrichContacts(
  contacts: Contact[],
  config: EnrichmentConfig,
  onProgress?: (progress: number) => void
): Promise<Contact[]> {
  const enrichedContacts: Contact[] = [];
  
  for (let i = 0; i < contacts.length; i++) {
    const contact = contacts[i];
    
    try {
      // Extract variables for prompt generation
      const variables = extractPromptVariables(
        contact,
        config.userProfile,
        config.userCompanyProfile
      );
      
      // Generate research prompt
      const researchPrompt = generatePrompt(RESEARCH_PROMPT, variables);
      
      // Call LLM for research
      const researchResult = await callLLM(researchPrompt, {
        apiKey: config.apiKey,
        model: config.model || 'gpt-4o-mini'
      });
      
      // Generate enhanced notes prompt
      const notesPrompt = generatePrompt(ENHANCED_NOTES_PROMPT, variables);
      
      // Call LLM for enhanced notes
      const notesResult = await callLLM(notesPrompt, {
        apiKey: config.apiKey,
        model: config.model || 'gpt-4o-mini'
      });
      
      // Create enriched contact
      const enrichedContact: Contact = {
        ...contact,
        aiResearch: researchResult,
        aiNotes: notesResult,
        enrichedAt: new Date().toISOString()
      };
      
      enrichedContacts.push(enrichedContact);
      
      // Report progress
      if (onProgress) {
        onProgress(((i + 1) / contacts.length) * 100);
      }
      
    } catch (error) {
      console.error(`Error enriching contact ${contact.name}:`, error);
      
      // Add contact without enrichment on error
      enrichedContacts.push({
        ...contact,
        aiResearch: `Error during enrichment: ${error instanceof Error ? error.message : 'Unknown error'}`,
        aiNotes: 'Enrichment failed - please try again',
        enrichedAt: new Date().toISOString()
      });
    }
  }
  
  return enrichedContacts;
}