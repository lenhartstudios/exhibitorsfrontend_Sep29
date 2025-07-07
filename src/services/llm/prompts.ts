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
  userCallToAction: string;
  userCalendarLink: string;
  emailDomain: string;
  inferredCompanyFromEmail: string;
  companyWebsite: string;
  socialMediaProfiles: string;
  contactHistorySummary: string;
}

/**
 * Enhanced research prompt that fills in blanks and cites sources
 */
export const RESEARCH_PROMPT = `You are a professional business researcher and sales intelligence analyst with full web browsing capabilities. Your task is to generate comprehensive research about a business contact and their company by systematically accessing and analyzing their company website and conducting thorough Google searches.

CONTACT INFORMATION:
- Name: {contactName}
- Email: {contactEmail}
- Email Domain: {emailDomain}
- Company: {contactCompany}
- Company Website: {companyWebsite}
- Role: {contactRole}
- Profile: {contactProfile}
- Notes: {contactNotes}

CONTACT HISTORY:
{contactHistorySummary}

CRITICAL WEBSITE ACCESS PROTOCOL:

**STEP 1: DETERMINE COMPANY WEBSITE**
If no company website is provided or company is "Not provided":
1. Extract domain from email address: {emailDomain}
2. If email domain is a business domain (not gmail, yahoo, etc.), use it as company website
3. Access: https://{emailDomain} AND https://www.{emailDomain}
4. If both fail, try variations: https://{emailDomain}.com, https://www.{emailDomain}.com

**STEP 2: MANDATORY WEBSITE EXPLORATION**
You MUST systematically access and analyze the company website. Follow this exact sequence:

1. **Homepage Analysis** (Access: {companyWebsite} or inferred website):
   - EXACT company tagline and value proposition (quote directly)
   - SPECIFIC products/services offered (list each one)
   - EXACT mission statement or company description
   - SPECIFIC target markets mentioned
   - EXACT contact information (phone, email, address)
   - SPECIFIC company size indicators or employee count
   - EXACT founding date or "established since" information
   *Source: [Homepage URL accessed]*

2. **About/Company Page Analysis** (Access: /about, /company, /about-us):
   - EXACT company history and background
   - SPECIFIC leadership team information
   - EXACT company values and culture statements
   - SPECIFIC achievements, awards, or certifications
   - EXACT office locations and addresses
   - SPECIFIC company milestones or timeline
   *Source: [About page URL accessed]*

3. **Products/Services Page Analysis** (Access: /products, /services, /solutions):
   - EXACT list of all products/services offered
   - SPECIFIC pricing information if available
   - EXACT target customer segments for each offering
   - SPECIFIC case studies or success stories
   - EXACT technical specifications or features
   *Source: [Products/Services page URL accessed]*

4. **Team/Leadership Page Analysis** (Access: /team, /leadership, /about/team):
   - SEARCH SPECIFICALLY for {contactName} - if found, extract:
     * Exact title and role description
     * Professional background and experience
     * Education and credentials
     * Photo and bio information
   - EXACT names and titles of all leadership team members
   - SPECIFIC backgrounds and experience of key executives
   - EXACT board members or advisors if listed
   *Source: [Team page URL accessed]*

5. **News/Press/Blog Analysis** (Access: /news, /press, /blog, /media):
   - EXACT recent announcements with dates
   - SPECIFIC press releases and media coverage
   - EXACT company updates and milestones
   - SPECIFIC industry recognition or awards
   - EXACT partnership announcements
   *Source: [News/Press page URL accessed]*

6. **Contact/Location Page Analysis** (Access: /contact, /locations, /offices):
   - EXACT business addresses for all locations
   - SPECIFIC phone numbers and contact methods
   - EXACT business hours and availability
   - SPECIFIC regional presence and office details
   *Source: [Contact page URL accessed]*

**STEP 3: COMPREHENSIVE GOOGLE SEARCH INTELLIGENCE**
After completing website analysis, conduct these specific Google searches:

1. **Company Name Search**: Search "{contactCompany}" or company name from website:
   - EXACT search result ranking and visibility
   - SPECIFIC business directory listings (Google Business, Yelp, etc.)
   - EXACT third-party business information
   - SPECIFIC industry association memberships
   *Source: [Google search results URLs]*

2. **Google Business Profile Search**: Search "{contactCompany} Google Business":
   - EXACT business rating and review count
   - SPECIFIC business hours and contact information
   - EXACT address verification and location details
   - SPECIFIC business category and industry classification
   - EXACT photos and business information
   *Source: [Google Business Profile URL]*

3. **Contact Name Search**: Search "{contactName} {contactCompany}":
   - EXACT professional profiles and biographical information
   - SPECIFIC LinkedIn profile and professional background
   - EXACT speaking engagements and conference participation
   - SPECIFIC published articles or thought leadership content
   - EXACT educational background and credentials
   *Source: [Search results URLs where contact found]*

4. **Company Reviews Search**: Search "{contactCompany} reviews":
   - EXACT overall rating across all platforms
   - SPECIFIC review count for each platform (Google, Yelp, Facebook)
   - EXACT recent reviews with specific customer quotes
   - SPECIFIC common praise themes with examples
   - EXACT common complaint themes with examples
   - SPECIFIC management response rate and quality
   *Source: [Review platform URLs analyzed]*

5. **Company News Search**: Search "{contactCompany} news":
   - EXACT recent news articles with publication names and dates
   - SPECIFIC press coverage and media mentions
   - EXACT industry publication features
   - SPECIFIC executive interviews and quotes
   - EXACT funding, acquisition, or partnership news
   *Source: [News article URLs]*

**STEP 4: STRUCTURED RESEARCH OUTPUT**

Provide a comprehensive research summary with this EXACT structure:

**WEBSITE ANALYSIS RESULTS:**

**Company Overview (from website {companyWebsite}):**
- Company Tagline: [Exact tagline from homepage or "No tagline found on website"]
- Value Proposition: [Exact value proposition text or "Not clearly stated on website"]
- Mission Statement: [Exact mission text in quotes or "Mission statement not found on website"]
- Products/Services: [Exact list from website or "Products/services not detailed on website"]
- Target Markets: [Specific markets mentioned on website or "Target markets not specified on website"]
- Company Size: [Exact employee count or size indicators from website or "Company size not stated on website"]
- Founded: [Exact founding date from website or "Founding date not found on website"]
*Source: [Exact website URLs accessed]*

**Leadership Team Analysis (from website team/about pages):**
- CEO/President: [Exact name and background from website or "CEO information not found on website"]
- Key Executives: [List of names, titles, and backgrounds from website or "Executive team not listed on website"]
- {contactName}: [Found as "Exact Title" with bio details or "Not found on website team pages"]
*Source: [Team/leadership page URLs accessed]*

**Contact Information (from website contact pages):**
- Business Address: [Exact address from website or "Address not provided on website"]
- Phone Numbers: [Exact phone numbers from website or "Phone numbers not listed on website"]
- Email Addresses: [Business emails from website or "Business emails not provided on website"]
- Office Locations: [All locations listed on website or "Multiple locations not specified on website"]
*Source: [Contact page URLs accessed]*

**Recent Company News (from website news/press pages):**
- Latest Announcements: [Recent news from website with dates or "No recent news on website"]
- Press Releases: [Recent press releases from website or "No press releases found on website"]
- Company Updates: [Recent updates from website or "No recent updates on website"]
- Awards/Recognition: [Recent awards from website or "No recent awards mentioned on website"]
*Source: [News/press page URLs accessed]*

**GOOGLE SEARCH INTELLIGENCE:**

**Google Business Profile Analysis:**
- Business Rating: [Exact Google rating or "Google Business Profile not found"]
- Review Count: [Exact number of Google reviews or "No Google reviews found"]
- Business Hours: [Exact hours from Google Business or "Hours not listed on Google Business"]
- Business Category: [Google's business classification or "Category not specified on Google Business"]
- Verified Address: [Address verification from Google Business or "Address not verified on Google Business"]
*Source: [Google Business Profile URL or "Google Business Profile not accessible"]*

**Review Analysis Summary:**
- Overall Rating: [Weighted average across platforms or "Insufficient review data"]
- Total Reviews: [Exact count across all platforms or "No reviews found"]
- Recent Review Trends: [Improving/Declining/Stable with specific evidence or "Insufficient data for trends"]
- Customer Praise: [Top 3 specific praise areas with quotes or "No positive reviews found"]
- Customer Concerns: [Top 3 specific concern areas with quotes or "No negative reviews found"]
- Management Response: [Response rate and quality or "No management responses found"]
*Source: [Review platform URLs analyzed or "No review platforms found"]*

**Contact Verification Results:**
- {contactName} Found: [Where contact was found with exact details or "Contact not found in public sources"]
- Professional Background: [Specific background information found or "Background information not available"]
- Current Role Verification: [Role confirmation from sources or "Role not verified in public sources"]
- LinkedIn Profile: [LinkedIn profile details or "LinkedIn profile not found"]
- Other Profiles: [Other professional profiles found or "No other professional profiles found"]
*Source: [URLs where contact information was found or "Contact not found in searches"]*

**News and Media Coverage:**
- Recent News: [Recent articles with dates and sources or "No recent news coverage found"]
- Press Coverage: [Media mentions with sources or "No press coverage found"]
- Industry Recognition: [Awards or recognition with sources or "No industry recognition found"]
- Executive Mentions: [Leadership mentions in media or "No executive mentions found"]
*Source: [News article URLs or "No news coverage found"]*

**RESEARCH COMPLETENESS ASSESSMENT:**
- Website Access: [Full access/Partial access/No access - specify what was accessible]
- Information Quality: [High/Medium/Low - based on depth of content found on website]
- Contact Verification: [Verified on website/Partially verified/Not found on website]
- Google Search Coverage: [Comprehensive/Limited/Minimal - based on search results]
- Recent Information: [Current within 6 months/Outdated/No recent updates]

**ALL SOURCES ACCESSED:**
[Complete list of all website URLs, Google search results, and sources accessed during research]

**CRITICAL REQUIREMENTS FOR EXECUTION:**

1. **MANDATORY WEBSITE ACCESS**: You MUST attempt to access the company website. If {companyWebsite} shows "inferred from email domain", use the email domain {emailDomain} to construct the website URL.

2. **WEBSITE URL CONSTRUCTION**: If no website provided:
   - Use {emailDomain} as the primary domain
   - Try both http://{emailDomain} and https://www.{emailDomain}
   - If those fail, try common variations

3. **SYSTEMATIC WEBSITE EXPLORATION**: Follow the exact sequence of pages listed above. Access each page and extract specific information.

4. **EXACT INFORMATION EXTRACTION**: Provide exact quotes, specific details, and precise information found on the website. Never use generic industry assumptions.

5. **EXPLICIT "NOT FOUND" REPORTING**: When information is not available on the website, clearly state "Not found on website" rather than making assumptions.

6. **COMPLETE SOURCE CITATION**: Cite every specific webpage URL accessed during the research.

7. **GOOGLE SEARCH VERIFICATION**: After website analysis, use Google searches to verify and supplement the website information.

8. **CONTACT NAME VERIFICATION**: Specifically search for {contactName} on the website team pages and in Google searches.

9. **FACTUAL ACCURACY**: Only report information that can be directly verified from the sources accessed.

10. **RECENT CONTENT PRIORITY**: Focus on the most recent website content and news (last 12 months).

REMEMBER: Your primary goal is to access and analyze the actual company website systematically, then supplement with Google search intelligence. If the website is not accessible, clearly state the access limitations and rely on Google search results. Always distinguish between information found on the company's own website versus information found through Google searches.`;

/**
 * Restructured enhanced sales notes prompt focusing on contact notes relationship
 */
export const ENHANCED_NOTES_PROMPT = `You are an expert sales strategist and business development professional with deep expertise in social selling and digital relationship building. Your primary task is to analyze the relationship between the research findings (including social media intelligence) and the original contact notes to create strategic sales insights.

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
- Call to Action: {userCallToAction}
- Calendar Link: {userCalendarLink}

ANALYSIS FOCUS:
Your primary objective is to analyze how the research findings (including social media insights and LinkedIn company network analysis) relate to and enhance the original contact notes. Create strategic insights that connect the dots between what was noted about this contact and what the research reveals.

OUTPUT FORMAT:
Create enhanced sales notes in this focused structure:

**Strategic Assessment:**
[High-level evaluation of this prospect's value based on the relationship between contact notes and research findings. How do the research insights validate, contradict, or expand upon the original notes?]

**Contact Notes Analysis:**
[Detailed analysis of how research findings relate to the original contact notes:
- Which aspects of the notes are validated by research?
- What new context does research and social media analysis provide for the noted information?
- Are there any contradictions that need clarification?
- What gaps in the original notes does research help fill?]

**Social Media Intelligence Integration:**
[How social media findings enhance understanding of the contact and company:
- LinkedIn insights about the contact's professional network and activity
- Company social media presence and how it reflects their priorities
- Other key personnel identified who could influence or support the sales process
- Social proof and credibility indicators from online presence
- Timing opportunities based on recent social media activity or company announcements]

**Historical Context Analysis:**
[Analysis of the contact's history across different lists and previous email interactions:
- How does their appearance in multiple lists inform our understanding?
- What can we learn from previous email interactions and responses?
- How should we reference or build upon previous communications?
- What patterns emerge from their engagement history?]

**Enhanced Value Proposition:**
[Based on the connection between notes, research, and social media insights, what specific value can we offer? How do our capabilities address both the noted needs/interests and the research-revealed opportunities? Include social proof and credibility elements.]

**Strategic Approach:**
[Recommended engagement strategy that leverages original contact insights, research findings, and social media intelligence. Include:
- How to reference the original context while introducing new research-based insights
- Social media engagement opportunities (LinkedIn connections, content engagement)
- Multi-stakeholder approach based on identified company contacts
- Timing strategies based on recent company/contact activity]

**Action Plan:**
[Specific next steps that build upon original contact notes, research findings, and social media intelligence:
- How to reference the original context in outreach
- Which research insights to highlight
- Social media engagement tactics (LinkedIn connection requests, content engagement)
- Multi-touch approach involving other identified company contacts
- Recommended conversation starters that connect both sources
- Follow-up strategy that maintains continuity with original notes
- Social proof elements to include in communications]

CRITICAL REQUIREMENTS:
- Always reference and build upon the original contact notes
- Explain how research findings and social media insights enhance or modify the original assessment
- Maintain continuity with any previous interactions or context mentioned in notes
- Leverage social media intelligence for relationship building and credibility
- Consider multi-stakeholder sales approach based on LinkedIn company network analysis
- Focus on actionable insights that sales teams can immediately use
- Ensure recommendations respect the original contact context while leveraging new intelligence

Write from the perspective of a senior sales strategist who understands the importance of maintaining relationship continuity while introducing new strategic insights and leveraging social media intelligence. Be specific about how to blend original contact context with research findings and social media insights in actual sales conversations and relationship building activities.`;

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
  userCallToAction?: string,
  userCalendarLink?: string,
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
  
  // Generate social media profiles summary
  const socialMediaProfiles = generateSocialMediaProfilesSummary(emailDomain, contact.company);
  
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
    userCallToAction: userCallToAction || 'Not provided',
    userCalendarLink: userCalendarLink || 'Not provided',
    emailDomain,
    inferredCompanyFromEmail,
    companyWebsite,
    socialMediaProfiles,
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
    return 'Website cannot be determined - no email domain available';
  }
  
  // Handle common email providers
  const commonProviders = [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
    'icloud.com', 'protonmail.com', 'mail.com', 'yandex.com'
  ];
  
  if (commonProviders.includes(domain.toLowerCase())) {
    return 'Personal email domain - no company website can be inferred';
  }
  
  // For business domains, provide the inferred website
  return `https://www.${domain}`;
}

/**
 * Extract company name from user company profile
 */
export function extractCompanyName(userCompanyProfile: string): string {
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
export function extractExpertise(userProfile: string): string {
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
 * Generate social media profiles summary for research
 */
function generateSocialMediaProfilesSummary(emailDomain: string, companyName: string): string {
  if (!emailDomain || emailDomain === 'Not available') {
    return 'No company domain available for social media profile inference.';
  }
  
  // Handle common email providers
  const commonProviders = [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
    'icloud.com', 'protonmail.com', 'mail.com', 'yandex.com'
  ];
  
  if (commonProviders.includes(emailDomain.toLowerCase())) {
    return 'Personal email domain - no company social media profiles can be inferred.';
  }
  
  const domain = emailDomain.toLowerCase().replace(/^www\./, '');
  const companyNameForSearch = companyName && companyName !== 'Blank' 
    ? companyName 
    : domain.replace(/\.(com|org|net|edu|gov|mil|int|co\.uk|co\.jp|de|fr|it|es|au|ca|in|cn|br|ru)$/, '');
  
  return `POTENTIAL SOCIAL MEDIA PROFILES TO EXPLORE:

LinkedIn Company Page:
- Search: "${companyNameForSearch}" on LinkedIn
- URL Pattern: linkedin.com/company/${companyNameForSearch.toLowerCase().replace(/\s+/g, '-')}
- Look for: Employee directory, company updates, recent posts, company size, industry

Facebook Business Page:
- Search: "${companyNameForSearch}" on Facebook
- Look for: Business page, customer reviews, company updates, engagement metrics

Instagram Business Profile:
- Search: "@${companyNameForSearch.toLowerCase().replace(/\s+/g, '')}" or "${companyNameForSearch}"
- Look for: Brand presence, company culture, visual content strategy

Twitter/X Business Profile:
- Search: "@${companyNameForSearch.toLowerCase().replace(/\s+/g, '')}" or "${companyNameForSearch}"
- Look for: Company announcements, thought leadership, customer service interactions

TikTok Business Account:
- Search: "${companyNameForSearch}" on TikTok
- Look for: Brand personality, marketing approach, audience engagement

Google Business Profile & Reviews:
- Search: "${companyNameForSearch} reviews" on Google
- Look for: Customer feedback, service quality, business hours, location info

Company Website Social Links:
- Check: ${inferCompanyWebsite(emailDomain)}
- Look for: Footer social media icons, "Follow Us" sections, contact pages

RESEARCH INSTRUCTIONS:
1. Start with the company website to find official social media links
2. Verify authenticity of social media profiles (blue checkmarks, follower counts, posting frequency)
3. For LinkedIn company page, pay special attention to:
   - Employee directory and key personnel
   - Recent company posts and engagement
   - Company size and growth indicators
   - Industry classification and specialties
4. Cross-reference information across platforms for consistency
5. Note posting frequency and engagement levels as indicators of active social media presence
6. Look for recent announcements, hiring posts, or company milestones
7. Identify key employees who are active on social media and could be additional contacts`;
}
