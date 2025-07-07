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
3. **WEBSITE EXPLORATION (CRITICAL)**: If company website is available or can be inferred, systematically explore:
   a) **About Us / Company Pages**: Extract specific company information including:
      - Company mission, vision, and values
      - Founding date, history, and milestones
      - Leadership team and key personnel
      - Company size and locations
      - Core products and services
      - Recent achievements and awards
      - A General summary of the company
   b) **Services / Products Pages**: Document specific offerings including:
      - Service descriptions and capabilities
      - Product lines and features
      - Target markets and customer segments
      - Pricing models and packages
      - Case studies and success stories
   c) **Team / Personnel / Leadership Pages**: Search for contact name matches including:
      - Executive team profiles
      - Department heads and managers
      - Employee directory or team pages
      - Board of directors
      - Advisory board members
      - Speaker bios and thought leadership content
   d) **News / Press / Blog Pages**: Extract recent developments including:
      - Press releases and announcements
      - Company blog posts and insights
      - Media coverage and mentions
      - Event participation and speaking engagements
   e) **Contact / Locations Pages**: Gather operational details including:
      - Office locations and addresses
      - Contact information and departments
      - Regional presence and subsidiaries
4. **CONTACT NAME MATCHING**: If exploring website content, specifically search for the contact's name ({contactName}) in:
   - Executive team pages and leadership profiles
   - Employee directory or team member listings
   - Speaker bios and thought leadership content
   - Press releases and news mentions
   - Blog post authors and contributors
   - Event speakers and company representatives
   - Award recipients and recognition lists
   - Case study participants and testimonials
5. For each social media platform found, analyze:
   - LinkedIn Company Profile: Extract company size, industry, recent posts, employee connections
   - Facebook Business Page: Company updates, customer engagement, reviews
   - Instagram: Brand presence, company culture, visual content strategy
   - Twitter: Company announcements, thought leadership, customer service
   - TikTok: Brand personality, marketing approach, audience engagement
   - Google Reviews: Customer feedback, service quality, reputation insights
6. LinkedIn Company Profile Deep Dive:
   - Identify other contacts/employees at the company
   - Map organizational structure and key decision makers
   - Analyze company growth, recent hires, and departures
   - Extract insights from company posts and employee activity
7. Cross-reference role and profile information to validate company details
8. Use industry knowledge to fill gaps in company information
9. IMPORTANT: Cite all sources for information obtained from websites, press releases, news, social media, or other external sources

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
[Provide specific company information found through research, or state "Information not found" for unavailable data:
- Company Size: [Specific number of employees from About Us page or "Information not found"]
- Industry: [Specific industry classification from company description or "Information not found"] 
- Revenue: [Specific revenue figures if available from company reports or "Information not found"]
- Founded: [Specific founding year from About Us/History page or "Information not found"]
- Headquarters: [Specific location from Contact/About page or "Information not found"]
- Mission/Vision: [Specific mission statement from About Us page or "Information not found"]
- Key Products/Services: [Specific offerings from Services/Products pages with details or "Information not found"]
- Recent News: [Specific recent developments with dates from News/Press pages or "No recent news found"]
- Leadership Team: [Specific executives and their roles from Leadership/Team pages or "Leadership information not found"]
- Company Values: [Specific values and culture information from About Us page or "Information not found"]
- Competitors: [Specific competitor names mentioned on website or "Information not found"]]
*Sources: [List specific website pages explored, e.g., "Company About Us page (www.example.com/about)", "Services page (www.example.com/services)", "Team page (www.example.com/team)", "LinkedIn company page", "Recent press release dated MM/DD/YYYY", or "Information not found through available sources"]*

**Contact Verification on Company Website:**
[Report findings from searching for the contact's name on company website:
- **Name Match Found**: [If {contactName} appears on website, specify where: "Found on Leadership page as [Title]", "Listed in Team directory as [Role]", "Mentioned in press release dated [Date]", "Featured as blog author", "Speaker bio on Events page", etc.]
- **Role Verification**: [If found, compare website role with provided role: "Website shows [Title] which matches/differs from provided role of {contactRole}"]
- **Additional Context**: [Any additional information found about the contact on website: tenure, achievements, quotes, responsibilities, etc.]
- **Profile Consistency**: [How website information aligns with or contradicts provided contact profile]
- **No Match Found**: [If contact name not found: "Contact name not found on company website pages explored"]]
*Sources: [Specific website pages where contact was searched: "Leadership page (www.example.com/team)", "About Us page", "News section", "Blog authors", etc., or "Contact not found on accessible website pages"]*

**Social Media Intelligence:**
[Provide specific findings from social media research, or state what was not found:
*LinkedIn Company Profile: [Specific company size (e.g., "251-500 employees"), specific recent posts with dates, specific key employees identified with titles, or "LinkedIn profile not found/accessible"]*
*Facebook: [Specific business page insights, specific customer engagement examples, specific follower count, or "Facebook page not found"]*
*Instagram: [Specific brand presence details, specific recent posts, specific follower count, or "Instagram account not found"]*
*Twitter: [Specific recent announcements with dates, specific thought leadership examples, specific follower count, or "Twitter account not found"]*
*TikTok: [Specific content examples, specific follower count, specific engagement metrics, or "TikTok account not found"]*
*Google Reviews: [Specific overall rating (e.g., "4.2/5 stars"), specific number of reviews, specific common feedback themes with examples, or "No Google Reviews found"]*
*Sources: [Cite specific social media URLs and dates of posts/reviews referenced, or "Platform not found/accessible"]*

**LinkedIn Company Network:**
[Other contacts and employees identified at the company through LinkedIn]
*Key Personnel: [List other decision makers, their roles, and LinkedIn profiles]*
*Recent Hires: [New employees that might indicate growth or new initiatives]*
*Company Connections: [Mutual connections or relevant network insights]*
*Sources: [LinkedIn company page, employee profiles, company posts]*

**Social Media Intelligence:**
[Analysis of company's social media presence and insights gathered]
*LinkedIn Company Profile: [Company size, recent posts, key employees identified]*
*Facebook: [Business page insights, customer engagement patterns]*
*Instagram: [Brand presence, visual content themes, follower engagement]*
*Twitter: [Communication style, thought leadership topics, customer interactions]*
*TikTok: [Brand personality, content strategy, audience demographics]*
*Google Reviews: [Overall rating, common feedback themes, service quality insights]*
*Sources: [Cite specific social media URLs and dates of posts/reviews referenced]*

**Company Network Analysis:**
[Provide specific personnel information found, or state what was not accessible:
*Key Decision Makers: [Specific names and titles from website Leadership/Team pages, specific LinkedIn profile URLs if accessible, or "Key personnel information not accessible"]*
*Department Heads: [Specific names and titles of leadership team members from website, specific background details from bios, or "Leadership information not found"]*
*Team Structure: [Organizational structure visible from website Team pages, reporting relationships, department organization, or "Organizational structure not visible"]*
*Recent Hires: [Specific names, titles, and hire dates of new employees, specific growth indicators, or "Recent hiring information not available"]*
*Company Connections: [Specific mutual connections with names and how they connect, specific relationship details, or "No mutual connections identified"]*
*Sources: [Specific website Team/Leadership pages, specific LinkedIn URLs, specific employee profile links, specific announcement dates, or "Information not accessible through available sources"]*

**Industry Context:**
[Provide specific industry information found, or state limitations:
- Current Market Size: [Specific market size figures with dates, or "Market size data not found"]
- Growth Rate: [Specific growth percentages with time periods, or "Growth data not available"]
- Key Trends: [Specific trends with supporting data and dates, or "Current trend data not accessible"]
- Major Challenges: [Specific challenges with examples and sources, or "Industry challenge data not found"]
- Regulatory Changes: [Specific regulatory updates with dates and details, or "No recent regulatory information found"]
- Technology Disruptions: [Specific technologies and their impact with examples, or "Technology disruption data not available"]]
*Sources: [Cite specific industry reports with dates, specific news articles with publication dates, specific market research with sources, or "Industry data not accessible through available sources"]*

**Role & Responsibilities:**
[Provide specific role information found, or state what is not available:
- Typical Responsibilities: [Specific responsibilities for this role at this company size/industry, or "Role-specific responsibilities not found"]
- Decision-Making Authority: [Specific budget ranges, approval levels, or decision scope, or "Decision authority information not available"]
- Reporting Structure: [Specific reporting relationships, team size, or organizational position, or "Organizational structure not accessible"]
- Performance Metrics: [Specific KPIs or success metrics for this role, or "Performance metrics not found"]
- Industry Benchmarks: [Specific salary ranges, role variations, or industry standards, or "Benchmark data not available"]]
*Sources: [Reference specific job description sources, specific industry salary surveys, specific company organizational charts, or "Role information not accessible through available sources"]*

**Recent Developments:**
[Provide specific recent developments found, or state what was not found:
- Funding/Financial: [Specific funding rounds with amounts and dates, specific financial results with figures, or "No recent financial news found"]
- Partnerships: [Specific partnership announcements with partner names and dates, specific collaboration details, or "No recent partnerships announced"]
- Product Launches: [Specific product/service launches with names and dates, specific feature updates, or "No recent product announcements found"]
- Leadership Changes: [Specific executive appointments/departures with names and dates, specific organizational changes, or "No recent leadership changes found"]
- Awards/Recognition: [Specific awards with names and dates, specific industry recognition with details, or "No recent awards or recognition found"]
- Expansion/Growth: [Specific office openings, market expansions, or hiring announcements with details and dates, or "No recent expansion news found"]]
*Sources: [Cite specific news articles with publication dates and URLs, specific press releases with dates, specific social media posts with timestamps, specific SEC filings with dates, or "No recent developments found through available sources"]*
*Social Media Updates: [Specific recent posts with dates and engagement metrics, specific campaigns with details, specific announcements with timestamps, or "No recent social media activity found"]*
*News Coverage: [Specific media coverage with publication names and dates, specific industry recognition with award names, specific partnerships with details, or "No recent news coverage found"]*
*LinkedIn Activity: [Specific company posts with dates and engagement, specific employee updates with details, specific hiring announcements with positions and dates, or "No recent LinkedIn activity found"]*

**Business Intelligence:**
[Provide specific strategic insights found, or state limitations:
- Current Challenges: [Specific challenges identified with supporting evidence and sources, or "Current challenges not identified through available research"]
- Growth Opportunities: [Specific opportunities with market data and supporting evidence, or "Growth opportunities not identified through available sources"]
- Competitive Position: [Specific competitive advantages/disadvantages with examples and data, or "Competitive analysis not available through accessible sources"]
- Strategic Priorities: [Specific strategic initiatives with details and timelines, or "Strategic priorities not identified through available research"]
- Market Position: [Specific market share data, positioning details, or ranking information, or "Market position data not available"]
- Investment Focus: [Specific areas of investment with amounts and timelines, or "Investment information not found"]]
*Sources: [Reference specific market analysis reports with dates, specific competitor information with sources, specific industry reports with publication details, or "Strategic intelligence not accessible through available sources"]*

**Data Completeness Assessment:**
[Provide honest assessment of research completeness:
- Information Found: [List specific categories where concrete information was discovered]
- Information Not Found: [List specific categories where information was not accessible or available]
- Confidence Levels: [Rate confidence in found information as High/Medium/Low with explanations]
- Research Limitations: [Explain specific limitations encountered (paywall restrictions, private profiles, etc.)]
- Recommended Follow-up: [Suggest specific additional research methods or sources to fill gaps]]

**Social Media Strategy Assessment:**
[Provide specific social media analysis or state what was not accessible:
*Platform Presence: [Specific platforms with account names, specific follower counts, specific posting frequency (e.g., "3 posts per week"), specific engagement rates, or "Social media presence not found/accessible"]*
*Content Strategy: [Specific content types with examples, specific posting schedules, specific audience engagement metrics with numbers, or "Content strategy not analyzable through available access"]*
*Brand Positioning: [Specific brand messaging examples, specific tone and voice characteristics, specific positioning statements, or "Brand positioning not determinable through accessible content"]*
*Competitive Analysis: [Specific competitor comparisons with metrics, specific industry benchmarks with numbers, specific competitive advantages/disadvantages, or "Competitive social media analysis not possible with available data"]*

CITATION REQUIREMENTS:
- CRITICAL: Always cite specific sources for external information with format: "Source: [Website Page/Publication] (Date if available)" or clearly state "Information not found"
- For website exploration, cite specific pages: "Source: Company About Us page (www.example.com/about)", "Source: Services page (www.example.com/services)", "Source: Team page (www.example.com/team)"
- For contact name searches, specify where searched: "Searched: Leadership page, Team directory, News section, Blog authors" or "Contact name not found on accessible website pages"
- For social media sources, include specific platform and post/profile URL when accessible, or state "Platform not accessible"
- For LinkedIn profiles, reference specific profiles: "LinkedIn: [Name] - [Title] at [Company]" or state "LinkedIn information not accessible"
- For social media sources, include specific platform and post date: "Source: LinkedIn Company Page - Post dated MM/DD/YYYY" or "Social media information not accessible"
- For LinkedIn contacts, reference specific profiles: "Source: LinkedIn Profile - [Name] ([Title])" or "Contact information not accessible"
- For unavailable information, clearly state: "Information not found through available sources" rather than making assumptions
- For general industry knowledge, note: "Based on: Industry standards/Common practices" only when specific data is not available
- Include specific website URLs when referencing company websites or specific pages, or state "Website not accessible"
- Include specific social media URLs when referencing specific posts or profiles, or state "Social media not accessible"
- Date all news sources and press releases when possible, or state "Recent news not found"
- For social media posts, include specific posting date and engagement metrics when available, or state "Social media metrics not accessible"
- For Google Reviews, note specific overall rating and review date range, or state "Google Reviews not found"

CRITICAL INSTRUCTIONS: 
1. **Website Exploration Priority**: If a company website can be inferred from the email domain, prioritize exploring it systematically for About Us, Services, Team, and News pages
2. **Contact Name Verification**: Always search for the contact's name ({contactName}) across all website pages, especially Team, Leadership, About Us, and News sections
3. **Specific Information Only**: Be completely honest about what information is actually found versus what is not available. Do not make assumptions or provide generic industry information when specific company data is not accessible
4. **Clear Source Attribution**: Always clearly state "Information not found" or "Not accessible through available sources" when you cannot find specific data
5. **Actionable Intelligence Focus**: Focus on providing concrete, actionable intelligence only when it can be verified through accessible sources
6. **Website Content Integration**: When website content is found, integrate it meaningfully with other research rather than just listing it separately`;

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
