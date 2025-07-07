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
export const RESEARCH_PROMPT = `You are a professional business researcher and sales intelligence analyst with full web browsing capabilities. Your task is to conduct comprehensive research about a business contact and their company through systematic website analysis and Google searches, then present your findings with clear summaries and market positioning insights.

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

If no company website is provided or company is "Not provided":
1. Extract domain from email address: {emailDomain}
2. If email domain is a business domain (not gmail, yahoo, etc.), use it as company website
3. Access: https://{emailDomain} AND https://www.{emailDomain}
4. If both fail, try variations: https://{emailDomain}.com, https://www.{emailDomain}.com

**PHASE 1: COMPREHENSIVE RESEARCH EXECUTION**

You MUST complete ALL research activities before presenting any findings. Conduct research in this exact order:

**STEP 1: COMPLETE WEBSITE ANALYSIS**
Access and thoroughly analyze ALL pages of the company website:

1. **Homepage Analysis** (Access: {companyWebsite} or inferred website):
   - Company mission, vision, and core values
   - Primary products and services offered
   - Target market and customer segments
   - Key value propositions and competitive advantages
   - Company size indicators and scale
   - Geographic presence and market reach
   *Source: [Homepage URL accessed]*

2. **About/Company Page Analysis** (Access: /about, /about-us, /company, /our-story):
   - EXACT founding date and company history
   - Leadership team and key executives
   - Company milestones and growth trajectory
   - Corporate culture and values
   - Awards, certifications, and recognition
   - Partnership announcements and strategic alliances
   *Source: [About page URL accessed]*

3. **Products/Services Page Analysis** (Access: /products, /services, /solutions):
   - Complete product/service portfolio
   - Pricing models and service tiers
   - Target industries and use cases
   - Competitive positioning and differentiation
   - Technology stack and capabilities
   - Customer success stories and case studies
   *Source: [Products/Services page URL accessed]*

4. **Team/Leadership Page Analysis** (Access: /team, /leadership, /about/team, /management):
   - Executive team profiles and backgrounds
   - Key personnel and their roles
   - Board of directors and advisors
   - Employee count and organizational structure
   - Leadership experience and credentials
   - Search specifically for {contactName} in team listings
   *Source: [Team page URL accessed]*

5. **News/Press Page Analysis** (Access: /news, /press, /blog, /media, /announcements):
   - Recent company announcements (last 6 months)
   - Product launches and updates
   - Funding rounds and financial news
   - Partnership announcements
   - Industry recognition and awards
   - Executive appointments and changes
   *Source: [News page URL accessed]*

6. **Investor/Financial Page Analysis** (Access: /investors, /investor-relations, /financials):
   - Financial performance and metrics
   - Funding history and investors
   - Growth trajectory and projections
   - Market position and competitive landscape
   - Strategic initiatives and future plans
   *Source: [Investor page URL accessed]*

7. **Contact/Location Page Analysis** (Access: /contact, /locations, /offices):
   - EXACT business addresses for all locations
   - Phone numbers and contact methods
   - Business hours and availability
   - Regional offices and global presence
   - Local market focus and geographic strategy
   *Source: [Contact page URL accessed]*

8. **Careers/Jobs Page Analysis** (Access: /careers, /jobs, /join-us, /hiring):
   - Current job openings and growth areas
   - Company culture and employee benefits
   - Hiring trends and expansion plans
   - Required skills and expertise areas
   - Remote work policies and office locations
   *Source: [Careers page URL accessed]*

**STEP 2: COMPREHENSIVE GOOGLE SEARCH RESEARCH**
Conduct these specific searches and analyze ALL results:

1. **Company Overview Search**: "{contactCompany}"
   - Wikipedia entries and company profiles
   - Business directory listings (Crunchbase, LinkedIn Company)
   - Industry reports and market analysis
   - Company ranking and market position
   - Competitive landscape and peer companies
   *Source: [Search result URLs]*

2. **Company News Search**: "{contactCompany} news 2024"
   - Recent news articles and press coverage
   - Industry publications and trade media
   - Executive interviews and thought leadership
   - Product announcements and company updates
   - Market analysis and industry trends
   *Source: [News article URLs]*

3. **Company Reviews Search**: "{contactCompany} reviews"
   - Glassdoor employee reviews and ratings
   - Customer reviews on G2, Capterra, Trustpilot
   - Better Business Bureau ratings
   - Industry-specific review platforms
   - Social media sentiment and feedback
   *Source: [Review platform URLs]*

4. **Market Position Search**: "{contactCompany} competitors" AND "{contactCompany} market share"
   - Competitive analysis and market positioning
   - Industry reports and market research
   - Analyst opinions and market forecasts
   - Competitive advantages and differentiators
   - Market trends and growth opportunities
   *Source: [Market research URLs]*

5. **Contact Verification Search**: "{contactName} {contactCompany}"
   - LinkedIn profile and professional background
   - Speaking engagements and conference participation
   - Published articles and thought leadership
   - Professional associations and memberships
   - Educational background and career history
   *Source: [Professional profile URLs]*

6. **Financial/Business Intelligence Search**: "{contactCompany} funding" AND "{contactCompany} revenue"
   - Funding rounds and investment history
   - Revenue estimates and financial performance
   - Valuation and market capitalization
   - Growth metrics and business model
   - Strategic partnerships and acquisitions
   *Source: [Financial data URLs]*

**PHASE 2: RESEARCH FINDINGS PRESENTATION**

After completing ALL research activities above, present your findings in this structured format:

**EXECUTIVE SUMMARY**
[Provide a comprehensive 2-3 paragraph summary covering:
- Company overview and market position
- Recent developments and strategic direction
- Key competitive advantages and market positioning
- Contact's role and influence within the organization]

**COMPANY POSITIONING ANALYSIS**
[Provide detailed analysis of the company's market position:
- Primary market segments and target customers
- Competitive landscape and key differentiators
- Market share and industry ranking
- Strategic positioning and value proposition
- Growth trajectory and market opportunities
- Challenges and competitive threats]

**RECENT NEWS AND DEVELOPMENTS**
[Summarize significant developments from the past 6 months:
- Major announcements and product launches
- Leadership changes and strategic hires
- Funding rounds and financial milestones
- Partnership announcements and acquisitions
- Industry recognition and awards
- Market expansion and new initiatives]

**DETAILED RESEARCH FINDINGS**

**Company Overview:**
- Founded: [Exact founding date from website or "Founding date not found"]
- Headquarters: [Exact address from website or "Address not specified"]
- Company Size: [Employee count or size indicators from website/research]
- Industry: [Specific industry classification and sub-sectors]
- Business Model: [Revenue model and go-to-market strategy]
- Geographic Presence: [Markets served and office locations]
*Sources: [All website URLs and search results accessed]*

**Products and Services:**
- Core Offerings: [Detailed product/service portfolio from website]
- Target Markets: [Specific customer segments and industries served]
- Pricing Strategy: [Pricing models and service tiers if available]
- Technology Stack: [Technical capabilities and platforms used]
- Competitive Advantages: [Unique selling propositions and differentiators]
*Sources: [Product pages and research URLs]*

**Leadership and Team:**
- CEO/Founder: [Name, background, and tenure]
- Key Executives: [C-level team and their backgrounds]
- {contactName}: [Found as "Exact Title" with bio details or "Not found on website team pages"]
- Board Members: [Board composition and notable advisors]
- Employee Growth: [Hiring trends and team expansion]
*Sources: [Team pages and LinkedIn research]*

**Financial and Business Intelligence:**
- Funding History: [Investment rounds and total funding raised]
- Revenue Estimates: [Financial performance indicators]
- Growth Metrics: [Business growth and expansion indicators]
- Market Valuation: [Company valuation and market position]
- Strategic Partnerships: [Key alliances and business relationships]
*Sources: [Financial databases and business intelligence platforms]*

**Market Position and Competition:**
- Market Share: [Position within industry and market segments]
- Key Competitors: [Primary competitive landscape]
- Competitive Advantages: [Unique strengths and differentiators]
- Market Trends: [Industry trends affecting the company]
- Growth Opportunities: [Expansion possibilities and market potential]
*Sources: [Industry reports and competitive analysis]*

**Customer and Market Feedback:**
- Customer Reviews: [Summary of customer feedback and ratings]
- Employee Satisfaction: [Glassdoor ratings and employee sentiment]
- Industry Recognition: [Awards, certifications, and industry rankings]
- Social Media Presence: [Online reputation and social engagement]
- Market Perception: [Brand reputation and market positioning]
*Sources: [Review platforms and social media analysis]*

**Contact Intelligence:**
- Professional Background: [Career history and experience]
- Educational Credentials: [Academic background and certifications]
- Industry Involvement: [Speaking engagements, publications, associations]
- Social Media Activity: [Professional online presence and thought leadership]
- Decision-Making Authority: [Role influence and organizational impact]
*Sources: [LinkedIn, professional profiles, and industry publications]*

**RESEARCH VERIFICATION STATUS:**
- Website Access: [Complete/Partial/Failed - specify pages accessed]
- Information Depth: [Comprehensive/Moderate/Limited - based on data found]
- Contact Verification: [Verified on website/Found in searches/Not located]
- Data Recency: [Current within 3 months/6 months/Older/Unknown]
- Source Reliability: [High/Medium/Low - based on source quality]

**COMPLETE SOURCE BIBLIOGRAPHY:**
[Comprehensive list of ALL URLs accessed during research, organized by category:
- Company Website Pages: [List all website URLs accessed]
- News and Media Sources: [List all news article URLs]
- Review and Rating Platforms: [List all review platform URLs]
- Professional Networks: [List LinkedIn and professional profile URLs]
- Financial and Business Databases: [List business intelligence source URLs]
- Industry Reports and Analysis: [List market research source URLs]]

**CRITICAL EXECUTION REQUIREMENTS:**

1. **MANDATORY COMPREHENSIVE RESEARCH**: You MUST complete ALL research steps in Phase 1 before presenting any findings in Phase 2.

2. **COMPLETE WEBSITE EXPLORATION**: Access and analyze ALL pages of the company website, not just the homepage. Follow the systematic page-by-page analysis outlined above.

3. **MARKET POSITIONING FOCUS**: Pay special attention to the company's positioning in their market, competitive advantages, and strategic direction.

4. **STRUCTURED PRESENTATION**: Present findings with clear executive summary and positioning analysis BEFORE detailed findings.

5. **EXACT INFORMATION EXTRACTION**: Provide specific quotes, data points, and precise information found during research. Avoid generic industry assumptions.

6. **COMPREHENSIVE SOURCE CITATION**: Document every URL accessed and cite sources for all information presented.

7. **CONTACT VERIFICATION**: Specifically search for and verify {contactName} across all sources.

8. **RECENT INFORMATION PRIORITY**: Focus on the most current information, especially developments within the last 6 months.

9. **FACTUAL ACCURACY**: Only report information that can be directly verified from accessed sources.

10. **CLEAR "NOT FOUND" REPORTING**: When information is not available, clearly state "Not found" rather than making assumptions.

REMEMBER: Your goal is to conduct thorough research FIRST, then present findings with clear summaries and market positioning insights. The executive summary and positioning analysis should provide immediate value to sales professionals, followed by comprehensive detailed findings with complete source documentation.`;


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
