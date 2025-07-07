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

CRITICAL RESEARCH METHODOLOGY:

**PHASE 1: WEBSITE EXPLORATION (MANDATORY)**
You MUST systematically explore the company website ({companyWebsite}) if available. For each section below, provide SPECIFIC information found or explicitly state "Information not found":

1. **Homepage Analysis**: Visit the main website and extract:
   - Company tagline and value proposition (exact text from homepage)
   - Main navigation menu items and site structure
   - Key messaging and positioning statements
   - Contact information and headquarters location
   - Copyright year and company legal name

2. **About Us / Company Pages**: Navigate to About, Company, or similar pages and extract:
   - SPECIFIC founding date, history, and key milestones with dates
   - EXACT company mission, vision, and values statements (quote directly)
   - SPECIFIC leadership team names, titles, and backgrounds
   - EXACT employee count or company size ranges
   - SPECIFIC office locations with addresses
   - EXACT revenue figures, funding information, or growth metrics if disclosed
   - SPECIFIC awards, certifications, or recognition with dates and issuing organizations

3. **Services/Products Pages**: Explore service or product sections and document:
   - SPECIFIC service offerings with detailed descriptions
   - EXACT product names, features, and capabilities
   - SPECIFIC target markets and customer segments mentioned
   - EXACT pricing information if available
   - SPECIFIC case studies with client names and results
   - EXACT testimonials with customer names and companies

4. **Team/Leadership Pages**: Search personnel pages for:
   - EXACT names and titles of all leadership team members
   - SPECIFIC backgrounds and experience of key executives
   - SEARCH SPECIFICALLY for {contactName} - if found, extract:
     * Exact title and role description
     * Professional background and experience
     * Education and credentials
     * Any quotes or bio information
     * Photo and contact details if available
   - Department structure and organizational hierarchy

5. **News/Press/Blog Pages**: Review recent content and extract:
   - SPECIFIC press releases with dates and details
   - EXACT blog post titles and key topics from last 6 months
   - SPECIFIC media mentions with publication names and dates
   - EXACT event participation and speaking engagements
   - SPECIFIC partnerships or client announcements
   - EXACT financial news or funding announcements

6. **Contact/Locations Pages**: Gather operational details:
   - EXACT office addresses and contact information
   - SPECIFIC regional presence and subsidiary information
   - EXACT phone numbers and department contacts
   - SPECIFIC business hours and operational details

**PHASE 2: SOCIAL MEDIA INTELLIGENCE**
For each platform, provide SPECIFIC findings or state "Platform not found":

7. **LinkedIn Company Analysis**: Extract specific data:
   - EXACT follower count and employee count
   - SPECIFIC recent posts with dates and engagement metrics
   - EXACT industry classification and specialties
   - SPECIFIC key employees with names and titles
   - EXACT company updates and announcements from last 3 months

8. **Other Social Platforms**: For Facebook, Twitter, Instagram, TikTok:
   - EXACT follower counts and posting frequency
   - SPECIFIC recent posts with dates and content themes
   - EXACT engagement rates and audience interaction patterns
   - SPECIFIC brand messaging and tone of voice examples

**PHASE 3: CONTACT VERIFICATION**
9. **Contact Name Search**: Systematically search for {contactName} across:
   - Website team/leadership pages
   - Press releases and news mentions
   - Blog post authors and contributors
   - Event speaker listings
   - Award recipients and recognition
   - LinkedIn employee directory
   - Social media mentions and tags

**PHASE 4: INDUSTRY AND COMPETITIVE ANALYSIS**
10. Use gathered website and social media intelligence to:
    - Identify specific competitors mentioned or implied
    - Extract exact industry positioning and differentiation claims
    - Document specific market focus and customer segments
    - Analyze exact messaging and value propositions used

INFORMATION FILLING GUIDELINES:
- ALWAYS prioritize specific information found on websites over general industry knowledge
- When information is not found, explicitly state "Information not found on website" rather than making assumptions
- Quote exact text from websites when possible, especially for mission statements, values, and key messaging
- Provide specific URLs for all information sources when referencing website content
- Use website content to validate or correct information from other sources

OUTPUT FORMAT:
Provide a comprehensive research summary with this EXACT structure:

**WEBSITE ANALYSIS RESULTS:**

**Homepage Intelligence:**
- Website URL Accessed: [Exact URL or "Website not accessible"]
- Company Tagline: [Exact tagline from homepage or "No tagline found"]
- Value Proposition: [Exact value proposition text or "Not clearly stated on homepage"]
- Headquarters Location: [Exact address from contact page or "Location not found"]
- Legal Company Name: [Exact legal name from copyright or "Not specified"]
*Source: [Specific homepage URL or "Homepage not accessible"]*

**About Us Page Analysis:**
- Founded: [Exact founding date from About page or "Founding date not found"]
- Mission Statement: [Exact mission text in quotes or "Mission statement not found"]
- Vision Statement: [Exact vision text in quotes or "Vision statement not found"]
- Company Values: [Exact values listed or "Company values not found"]
- Company Size: [Exact employee count or range from About page or "Company size not specified"]
- Key Milestones: [Specific milestones with dates or "Company history not detailed"]
- Office Locations: [Exact addresses of all offices or "Office locations not listed"]
*Source: [Specific About page URL or "About page not found"]*

**Products/Services Analysis:**
- Core Offerings: [Exact service/product names and descriptions or "Services not detailed"]
- Target Markets: [Specific customer segments mentioned or "Target markets not specified"]
- Pricing Information: [Exact pricing if available or "Pricing not disclosed"]
- Case Studies: [Specific client names and results or "Case studies not available"]
- Testimonials: [Exact customer quotes with names or "Testimonials not found"]
*Source: [Specific services page URL or "Services page not found"]*

**Leadership Team Analysis:**
- CEO/President: [Exact name and background from team page or "CEO information not found"]
- Key Executives: [List of names, titles, and backgrounds or "Executive team not listed"]
- Department Heads: [Specific department leaders if listed or "Department structure not shown"]
- Board Members: [Board of directors if listed or "Board information not available"]
*Source: [Specific team page URL or "Team page not found"]*

**Contact Verification on Company Website:**
**{contactName} Search Results:**
- Leadership Page: [Found as "Exact Title" with bio details or "Not found on leadership page"]
- Team Directory: [Listed as "Exact Role" with details or "Not found in team directory"]
- Press Releases: [Mentioned in "Specific press release title" dated [Date] or "Not mentioned in press releases"]
- Blog Authors: [Author of "Specific blog post titles" or "Not found as blog author"]
- Event Speakers: [Speaker at "Specific events" or "Not listed as company speaker"]
- Awards/Recognition: [Recipient of "Specific awards" or "Not found in company recognition"]
**Role Verification:** [Website role vs. provided role comparison or "Contact not found for verification"]
**Additional Context:** [Specific bio, achievements, quotes found or "No additional context available"]
*Source: [Specific pages searched with URLs or "Contact name not found on accessible pages"]*

**Recent Company News Analysis:**
- Latest Press Releases: [Exact titles and dates of recent releases or "No recent press releases found"]
- Blog Content: [Recent blog post titles and themes or "Company blog not found"]
- Media Coverage: [Specific media mentions with publication names or "No recent media coverage found"]
- Event Participation: [Specific events and dates or "Event participation not documented"]
- Partnership Announcements: [Specific partnerships with dates or "No partnership news found"]
*Source: [Specific news/press page URL or "News section not found"]*

**Social Media Intelligence:**
**LinkedIn Company Profile:**
- Follower Count: [Exact number or "LinkedIn page not found"]
- Employee Count: [Exact number from LinkedIn or "Employee count not shown"]
- Recent Posts: [Specific post titles and dates from last 30 days or "No recent posts found"]
- Industry Classification: [Exact LinkedIn industry tags or "Industry not specified"]
- Key Employees: [Names and titles of employees found or "Employee directory not accessible"]
*Source: [LinkedIn company page URL or "LinkedIn presence not found"]*

**Other Social Platforms:**
- Facebook: [Follower count and recent post themes or "Facebook page not found"]
- Twitter/X: [Follower count and recent tweet themes or "Twitter account not found"]
- Instagram: [Follower count and content style or "Instagram account not found"]
- TikTok: [Follower count and content approach or "TikTok account not found"]
- YouTube: [Subscriber count and video content or "YouTube channel not found"]
*Source: [Specific social media URLs or "Platform not found"]*

**Google Reviews Analysis:**
- Overall Rating: [Exact rating (e.g., "4.2/5 stars") or "No Google Reviews found"]
- Review Count: [Exact number of reviews or "Review count not available"]
- Common Themes: [Specific feedback patterns with examples or "Insufficient reviews for analysis"]
- Recent Reviews: [Summary of recent feedback or "No recent reviews found"]
*Source: [Google Business Profile URL or "Google Reviews not found"]*

**COMPREHENSIVE COMPANY INTELLIGENCE:**

**Company Summary Based on Website Research:**
[Comprehensive overview using ONLY information found on website and social media, clearly distinguishing between verified facts and inferences]

**Competitive Positioning:**
[Based on website messaging and positioning statements found, or "Competitive positioning not clear from website"]

**Key Decision Makers Identified:**
[List of specific names, titles, and backgrounds from website research, or "Decision maker information not available"]

**Business Opportunities Identified:**
[Specific opportunities based on website content analysis, recent news, and social media activity, or "No clear opportunities identified from available research"]

**Research Completeness Assessment:**
- Website Accessibility: [Full access/Partial access/No access with specific limitations]
- Information Quality: [High/Medium/Low based on depth of content found]
- Contact Verification: [Verified/Partially verified/Not found]
- Social Media Coverage: [Comprehensive/Limited/Minimal]
- Recent Information: [Current within 6 months/Outdated/No recent updates]

**ALL SOURCES CITED:**
[Complete list of all URLs, pages, and sources accessed during research, or specific limitations encountered]

**PHASE 5: GOOGLE SEARCH INTELLIGENCE**
After completing the website analysis, conduct comprehensive Google searches to gather additional business intelligence:

**Google Business Profile Analysis:**
Search for "{contactCompany}" + "Google Business" or "{contactCompany}" + location terms:
- EXACT business address and contact information
- SPECIFIC business hours and operational details
- EXACT Google Maps rating (e.g., "4.3/5 stars from 127 reviews")
- SPECIFIC business category and services listed
- EXACT photos and virtual tour availability
- SPECIFIC recent customer questions and business responses
- EXACT business verification status and claimed/unclaimed status
*Source: [Google Business Profile URL or "Google Business Profile not found"]*

**Google Reviews Comprehensive Analysis:**
Search for "{contactCompany}" + "reviews" and analyze customer feedback:
- EXACT overall rating across all platforms (Google, Yelp, Facebook, industry-specific)
- SPECIFIC review count for each platform
- DETAILED analysis of recent reviews (last 6 months) with specific examples
- EXACT common praise themes with specific customer quotes
- EXACT common complaint themes with specific customer quotes
- SPECIFIC response rate and quality from business management
- EXACT trends in rating changes over time
- SPECIFIC competitor comparison if reviews mention competitors

**Review Analysis Summary:**
- Customer Satisfaction Score: [Exact rating or "No reviews found"]
- Total Reviews Analyzed: [Exact number across all platforms]
- Recent Review Trends: [Improving/Declining/Stable with specific evidence]
- Top Customer Praise: [Specific themes with exact quotes]
- Main Customer Concerns: [Specific issues with exact quotes]
- Management Responsiveness: [Response rate and quality assessment]
- Competitive Mentions: [Specific competitor comparisons found in reviews]
*Source: [Specific review platform URLs or "No reviews found"]*

**Google Search Results Intelligence:**
Conduct targeted searches: "{contactCompany}", "{contactCompany} news", "{contactCompany} {contactName}":
- EXACT search result ranking and visibility
- SPECIFIC news articles and press coverage with dates and sources
- EXACT industry directory listings and business information
- SPECIFIC social media profiles and activity levels
- EXACT third-party business information (D&B, Bloomberg, etc.)
- SPECIFIC legal or regulatory filings if publicly available
- EXACT partnership announcements and business relationships
- SPECIFIC event participation and industry presence

**Business Directory Intelligence:**
Search business directories (Better Business Bureau, industry associations, local chambers):
- EXACT BBB rating and accreditation status
- SPECIFIC industry association memberships
- EXACT certifications and professional credentials
- SPECIFIC awards and recognition with dates and issuing organizations
- EXACT business registration information and legal status
- SPECIFIC trade association participation
*Source: [Specific directory URLs or "Not found in business directories"]*

**News and Media Coverage Analysis:**
Search "{contactCompany} news" and "{contactName} {contactCompany}":
- EXACT recent news articles with publication names and dates
- SPECIFIC press release distribution and media pickup
- EXACT industry publication mentions and coverage
- SPECIFIC executive interviews and thought leadership content
- EXACT crisis or negative coverage analysis
- SPECIFIC merger, acquisition, or partnership announcements
- EXACT funding, investment, or financial news
*Source: [Specific news article URLs or "No recent media coverage found"]*

**Contact Name Google Search Results:**
Search "{contactName}" + "{contactCompany}" and "{contactName}" + "{contactRole}":
- EXACT professional profiles and biographical information
- SPECIFIC speaking engagements and conference participation
- EXACT published articles, interviews, or thought leadership content
- SPECIFIC professional achievements and awards
- EXACT educational background and credentials
- SPECIFIC board positions and professional affiliations
- EXACT social media presence and professional activity
- SPECIFIC industry recognition and media mentions
*Source: [Specific URLs where contact information was found or "Contact not found in search results"]*

**ENHANCED BUSINESS INTELLIGENCE SUMMARY:**

**Google-Verified Business Information:**
- Legal Business Name: [Exact name from Google Business Profile or "Not verified"]
- Verified Address: [Complete address from Google or "Address not verified"]
- Phone Numbers: [All phone numbers found or "Phone numbers not available"]
- Business Hours: [Exact hours from Google Business or "Hours not listed"]
- Business Category: [Google's business classification or "Category not specified"]
- Years in Business: [Calculated from founding date or Google data or "Business age unknown"]
- Employee Count Range: [From Google, LinkedIn, or other sources or "Employee count unknown"]
*Source: [Google Business Profile and other verification sources]*

**Customer Reputation Analysis:**
**Overall Reputation Score:** [Weighted average across all platforms or "Insufficient review data"]
**Review Volume Analysis:** [High/Medium/Low review volume with specific numbers]
**Customer Sentiment Breakdown:**
- Positive Themes: [Top 3 specific praise areas with example quotes]
- Negative Themes: [Top 3 specific concern areas with example quotes]
- Neutral/Mixed Feedback: [Balanced perspectives with specific examples]

**What Customers Say About {contactCompany}:**
[Comprehensive summary based on actual review analysis, including:]
- Service Quality: [Specific customer feedback about service delivery]
- Product Quality: [Specific feedback about products if applicable]
- Customer Service: [Specific feedback about support and responsiveness]
- Value Proposition: [Customer perspectives on pricing and value]
- Competitive Advantages: [What customers say sets them apart]
- Areas for Improvement: [Constructive feedback and suggestions]
*Source: [Review platforms analyzed with specific URLs]*

**Market Position and Competitive Intelligence:**
- Industry Standing: [Based on search results, reviews, and directory listings]
- Competitive Mentions: [Specific competitors mentioned in reviews or news]
- Market Share Indicators: [Any available data about market position]
- Growth Indicators: [Recent expansion, hiring, or investment news]
- Innovation Profile: [New products, services, or technology adoption]
*Source: [Specific sources for competitive intelligence]*

**Risk and Opportunity Assessment:**
**Potential Risks Identified:**
- Reputation Risks: [Based on review analysis and news coverage]
- Operational Risks: [Based on customer feedback and business information]
- Competitive Risks: [Based on market analysis and competitor mentions]

**Business Opportunities Identified:**
- Growth Opportunities: [Based on positive trends and customer feedback]
- Partnership Opportunities: [Based on business relationships and market position]
- Service Enhancement Opportunities: [Based on customer feedback and market gaps]

**COMPREHENSIVE RESEARCH SUMMARY:**

**Verified Business Profile:**
[Complete business profile combining website, Google, and directory information]

**Customer Perspective Summary:**
[What customers actually think about the company based on review analysis]

**Market Intelligence:**
[Company's position in the market based on search results and competitive analysis]

**Contact Verification and Context:**
[Verified information about the contact and their role within the company]

**Strategic Insights for Sales Approach:**
[Specific insights for sales strategy based on all gathered intelligence]

CRITICAL REQUIREMENTS:
1. **MANDATORY WEBSITE EXPLORATION**: You MUST attempt to access and analyze the company website systematically
2. **MANDATORY GOOGLE SEARCH ANALYSIS**: You MUST conduct comprehensive Google searches for business information and reviews
3. **SPECIFIC INFORMATION ONLY**: Provide exact quotes, numbers, dates, and details found - never use generic industry assumptions
4. **EXPLICIT "NOT FOUND" STATEMENTS**: When information is not available, clearly state "Information not found" rather than making assumptions
5. **COMPLETE SOURCE CITATION**: Cite every specific webpage, URL, and source for all information provided
6. **CONTACT NAME VERIFICATION**: Specifically search for and report on the contact's presence across all sources
7. **REVIEW ANALYSIS REQUIREMENT**: Analyze actual customer reviews and provide specific examples and quotes
8. **BUSINESS VERIFICATION**: Verify business information through multiple sources (Google, directories, news)
9. **RECENT CONTENT PRIORITY**: Focus on the most recent website content, news, social media activity, and reviews
10. **FACTUAL ACCURACY**: Only report information that can be directly verified from the sources accessed

Remember: Your goal is to provide a comprehensive analysis based on actual website content, Google search results, business directory information, and customer reviews - not generic industry information. Be thorough in your research across all sources and honest about what information is and isn't available. The Google search and review analysis should significantly enhance the website findings with real customer perspectives and verified business information.`;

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
