<<<<<<< HEAD
import { Contact } from '../types';
=======
import { Contact } from '../../types';
import { generateContactHistorySummary } from '../utils/contactHistoryUtils';
<<<<<<< HEAD
>>>>>>> fb5768d (Fix missing import error)
=======
import { callLLM } from './llm/llmService';

export interface EnrichmentConfig {
  userProfile: string;
  userCompanyProfile: string;
  apiKey?: string;
  model?: string;
}
>>>>>>> 05f0fa6 (Fix missing exports in enrichmentApi.ts)

const SUMMARIZE_WEBSITE_API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/website/summarize';

interface EnrichmentResult {
  contactId: string;
  research: string;
  // enrichedNote: string;
}

interface SummarizeWebsiteApiResponse {
  data: {
    summary: string;
    aboutUs: string;
    meetTheTeam: string;
    socials: Record<string, string>;
  };
}

/**
 * Enrich contacts with research and enhanced notes
 * Using LLM-powered analysis for comprehensive contact enrichment
 */
export async function enrichContacts(contacts: Contact[]): Promise<EnrichmentResult[]> {
  console.log('Starting contact enrichment process...', {
    contactCount: contacts.length,
  });

  try {
    const enrichmentResults: Promise<EnrichmentResult>[] = contacts.map(async (contact) => {
      const research = await generateResearch(contact);

      return {
        contactId: contact.id,
        research,
      };
      // enrichedNote: generateEnrichedNote(contact, userProfile, userCompanyProfile),
    });

    // console.log('Contact enrichment completed successfully:', {
    //   enrichedCount: enrichmentResults.length,
    //   sampleResearch: enrichmentResults[0]?.research?.substring(0, 100) + '...',
    // });

    return Promise.all(enrichmentResults);
  } catch (error) {
    console.error('Enrichment process failed:', error);
    throw new Error(`Failed to enrich contacts: ${error.message}`);
  }
}

/**
 * Generate comprehensive research for a contact
 * This is the fallback mock implementation
 */
async function generateResearch(contact: Contact): Promise<string> {
  const formData = new FormData();
  formData.append('url', contact.email.split('@')[1]);

  const response = await fetch(SUMMARIZE_WEBSITE_API_ENDPOINT, {
    method: 'POST',
    body: formData,
  });

  console.log('Research result:', {
    status: response.status,
    statusText: response.statusText,
    type: response.type,
    headers: Object.fromEntries(response.headers.entries()),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    console.error('API Error:', {
      status: response.status,
      statusText: response.statusText,
      error: errorData,
    });

    throw new Error(`API Error: ${response.status} ${errorData?.message || response.statusText}`);
  }

  const data = (await response.json()) as SummarizeWebsiteApiResponse;

  // Validate that we received a valid summary body
  if (!data?.data?.summary) {
    console.error('Invalid API Response:', {
      received: data,
    });
    throw new Error('API returned an invalid response: Missing summary');
  }

  console.log('API Success:', {
    summaryLength: data.data.summary.length,
    preview: data.data.summary.substring(0, 100) + '...',
    aboutUs: data.data.aboutUs,
    meetTheTeam: data.data.meetTheTeam,
    socials: Object.entries(data.data.socials)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', '),
  });

  return data.data.summary;

  //   return `Research Summary for ${companyName}:

  // Company Overview: ${companyName} operates in the ${industry} sector and appears to be a ${companySize} organization based on available indicators. ${contact.name} serves as ${contactRole}, positioning them as a key decision-maker in their domain.

  // Industry Context: The ${industry} industry is currently experiencing ${recentTrends}. Companies in this space are particularly focused on ${challenges}.

  // Recent Developments: Based on publicly available information, organizations like ${companyName} are likely prioritizing digital transformation initiatives, operational efficiency improvements, and strategic partnerships to maintain competitive advantage.

  // Key Insights: ${contact.name}'s role as ${contactRole} suggests they would be involved in decisions related to ${getDecisionAreas(contactRole)}. Their background and position indicate they would be interested in solutions that address ${getRelevantSolutions(industry, contactRole)}.

  // Contact Profile: ${contact.profile && contact.profile !== 'Blank' ? `Additional context from their profile indicates: ${contact.profile.substring(0, 200)}${contact.profile.length > 200 ? '...' : ''}` : 'Limited additional profile information available.'}`;
}

// /**
//  * Generate CEO-focused enriched note
//  */
// function generateEnrichedNote(contact: Contact, userProfile: string, userCompanyProfile: string): string {
//   const companyName = contact.company && contact.company !== 'Blank' ? contact.company : 'their organization';
//   const contactRole = contact.role && contact.role !== 'Blank' ? contact.role : 'key decision maker';
//   const userCompany = extractCompanyName(userCompanyProfile);
//   const userExpertise = extractExpertise(userProfile);
//   const originalNotes = contact.notes && contact.notes !== 'Blank' ? contact.notes : '';
//   const industry = inferIndustryFromCompany(contact.company, contact.role);
//   const valueProposition = generateValueProposition(industry, contactRole, userExpertise);
//   const urgency = generateUrgencyFactors(industry);

//   return `Executive Sales Opportunity: ${contact.name} at ${companyName}

// Strategic Value: ${contact.name}, serving as ${contactRole} at ${companyName}, represents a high-value prospect for ${userCompany}. Their position indicates direct influence over ${getInfluenceAreas(contactRole)} decisions, making them an ideal entry point for strategic partnerships.

// Business Case: ${valueProposition} Given the current ${industry} landscape, ${companyName} likely faces challenges around ${getIndustryChallenges(industry)}. Our expertise in ${userExpertise} positions us to deliver measurable value through ${getSpecificSolutions(industry)}.

<<<<<<< HEAD
// Timing & Urgency: ${urgency} This creates a compelling window for engagement, as organizations are actively seeking partners who can help them navigate these challenges effectively.

// ${originalNotes ? `Additional Context: ${originalNotes}` : ''}

// Recommended Approach: Position our conversation around their strategic initiatives and demonstrate how our proven track record in ${userExpertise} can accelerate their objectives. Focus on ROI, risk mitigation, and competitive advantage rather than product features.

// Next Steps: Schedule an executive briefing to discuss their current priorities and explore alignment opportunities. Prepare case studies relevant to ${industry} sector and ${contactRole} personas.`;
// }

// /**
//  * Extract company name from user company profile
//  */
// function extractCompanyName(userCompanyProfile: string): string {
//   const sentences = userCompanyProfile.split('.');
//   const firstSentence = sentences[0] || userCompanyProfile;

//   // Look for company indicators
//   const companyIndicators = ['company', 'corporation', 'inc', 'llc', 'ltd', 'we are', 'we\'re'];
//   const words = firstSentence.toLowerCase().split(' ');

//   for (let i = 0; i < words.length; i++) {
//     if (companyIndicators.some(indicator => words[i].includes(indicator))) {
//       // Try to extract company name from context
//       if (i > 0) return words.slice(0, i).join(' ');
//     }
//   }

//   return 'our organization';
// }

// /**
//  * Extract expertise from user profile
//  */
// function extractExpertise(userProfile: string): string {
//   const expertiseKeywords = [
//     'technology', 'software', 'consulting', 'finance', 'marketing', 'sales',
//     'operations', 'strategy', 'digital transformation', 'analytics', 'automation',
//     'cloud', 'security', 'data', 'AI', 'machine learning'
//   ];

//   const profileLower = userProfile.toLowerCase();
//   const foundExpertise = expertiseKeywords.filter(keyword =>
//     profileLower.includes(keyword)
//   );

//   return foundExpertise.length > 0 ? foundExpertise.slice(0, 3).join(', ') : 'business solutions';
// }

// /**
//  * Infer industry from company and role information
//  */
// function inferIndustryFromCompany(company: string, role: string): string {
//   if (!company || company === 'Blank') {
//     return inferIndustryFromRole(role);
//   }

//   const companyLower = company.toLowerCase();
//   const roleLower = (role || '').toLowerCase();

//   // Financial services
//   if (companyLower.includes('bank') || companyLower.includes('financial') ||
//       companyLower.includes('capital') || companyLower.includes('investment') ||
//       companyLower.includes('credit') || companyLower.includes('insurance')) {
//     return 'financial services';
//   }

//   // Technology
//   if (companyLower.includes('tech') || companyLower.includes('software') ||
//       companyLower.includes('systems') || companyLower.includes('digital') ||
//       roleLower.includes('engineer') || roleLower.includes('developer')) {
//     return 'technology';
//   }

//   // Healthcare
//   if (companyLower.includes('health') || companyLower.includes('medical') ||
//       companyLower.includes('pharma') || companyLower.includes('hospital')) {
//     return 'healthcare';
//   }

//   // Manufacturing
//   if (companyLower.includes('manufacturing') || companyLower.includes('industrial') ||
//       companyLower.includes('automotive') || companyLower.includes('aerospace')) {
//     return 'manufacturing';
//   }

//   // Retail
//   if (companyLower.includes('retail') || companyLower.includes('consumer') ||
//       companyLower.includes('commerce') || companyLower.includes('store')) {
//     return 'retail';
//   }

//   return 'business services';
// }

// /**
//  * Infer industry from role when company info is limited
//  */
// function inferIndustryFromRole(role: string): string {
//   if (!role || role === 'Blank') return 'business services';

//   const roleLower = role.toLowerCase();

//   if (roleLower.includes('tech') || roleLower.includes('engineer') ||
//       roleLower.includes('developer') || roleLower.includes('architect')) {
//     return 'technology';
//   }

//   if (roleLower.includes('finance') || roleLower.includes('accounting') ||
//       roleLower.includes('treasury') || roleLower.includes('risk')) {
//     return 'financial services';
//   }

//   if (roleLower.includes('marketing') || roleLower.includes('sales') ||
//       roleLower.includes('business development')) {
//     return 'sales and marketing';
//   }

//   return 'business services';
// }

// /**
//  * Infer company size from company name and other indicators
//  */
// function inferCompanySize(company: string): string {
//   if (!company || company === 'Blank') return 'mid-market';

//   const companyLower = company.toLowerCase();

//   // Large enterprise indicators
//   const largeCompanyIndicators = [
//     'bank', 'financial', 'corporation', 'international', 'global',
//     'group', 'holdings', 'systems', 'solutions', 'technologies'
//   ];

//   if (largeCompanyIndicators.some(indicator => companyLower.includes(indicator))) {
//     return 'enterprise-level';
//   }

//   // Small business indicators
//   if (companyLower.includes('llc') || companyLower.includes('consulting') ||
//       companyLower.includes('services') || companyLower.includes('partners')) {
//     return 'small to mid-market';
//   }

//   return 'mid-market';
// }

// /**
//  * Get current industry trends
//  */
// function getIndustryTrends(industry: string): string {
//   const trends = {
//     'financial services': 'digital banking transformation, regulatory compliance automation, and fintech integration',
//     'technology': 'AI adoption, cloud migration, and cybersecurity enhancement',
//     'healthcare': 'telemedicine expansion, data analytics, and patient experience optimization',
//     'manufacturing': 'Industry 4.0 implementation, supply chain digitization, and sustainability initiatives',
//     'retail': 'omnichannel experiences, e-commerce optimization, and customer data analytics',
//     'business services': 'digital transformation, process automation, and remote work optimization'
//   };

//   return trends[industry] || 'digital transformation and operational efficiency improvements';
// }

// /**
//  * Get industry-specific challenges
//  */
// function getIndustryChallenges(industry: string): string {
//   const challenges = {
//     'financial services': 'regulatory compliance, cybersecurity threats, and customer experience modernization',
//     'technology': 'scalability, security, and competitive differentiation',
//     'healthcare': 'patient data security, operational efficiency, and regulatory compliance',
//     'manufacturing': 'supply chain resilience, quality control, and sustainability requirements',
//     'retail': 'inventory management, customer retention, and market competition',
//     'business services': 'operational efficiency, client satisfaction, and market differentiation'
//   };

//   return challenges[industry] || 'operational efficiency, cost management, and competitive positioning';
// }

// /**
//  * Get decision areas based on role
//  */
// function getDecisionAreas(role: string): string {
//   if (!role || role === 'Blank') return 'strategic initiatives';

//   const roleLower = role.toLowerCase();

//   if (roleLower.includes('ceo') || roleLower.includes('president') || roleLower.includes('chief')) {
//     return 'strategic planning, major investments, and organizational direction';
//   }

//   if (roleLower.includes('director') || roleLower.includes('vp') || roleLower.includes('vice president')) {
//     return 'departmental strategy, budget allocation, and operational improvements';
//   }

//   if (roleLower.includes('manager') || roleLower.includes('lead')) {
//     return 'team operations, process improvements, and tactical implementations';
//   }

//   if (roleLower.includes('analyst') || roleLower.includes('specialist')) {
//     return 'technical evaluations, vendor assessments, and implementation recommendations';
//   }

//   return 'operational decisions and process improvements';
// }

// /**
//  * Get relevant solutions based on industry and role
//  */
// function getRelevantSolutions(industry: string, role: string): string {
//   const solutions = {
//     'financial services': 'compliance automation, risk management platforms, and customer experience technologies',
//     'technology': 'scalability solutions, security frameworks, and development tools',
//     'healthcare': 'patient management systems, data analytics platforms, and compliance solutions',
//     'manufacturing': 'supply chain optimization, quality management systems, and IoT implementations',
//     'retail': 'customer analytics, inventory management, and e-commerce platforms',
//     'business services': 'process automation, client management systems, and productivity tools'
//   };

//   return solutions[industry] || 'efficiency improvements, cost reduction, and competitive advantage solutions';
// }

// /**
//  * Generate value proposition based on context
//  */
// function generateValueProposition(industry: string, role: string, userExpertise: string): string {
//   return `Our proven expertise in ${userExpertise} directly addresses the critical challenges facing ${industry} organizations today. We've helped similar companies achieve measurable improvements in operational efficiency, cost reduction, and competitive positioning.`;
// }

// /**
//  * Get influence areas based on role
//  */
// function getInfluenceAreas(role: string): string {
//   if (!role || role === 'Blank') return 'operational';

//   const roleLower = role.toLowerCase();

//   if (roleLower.includes('ceo') || roleLower.includes('president') || roleLower.includes('chief')) {
//     return 'strategic and executive-level';
//   }

//   if (roleLower.includes('director') || roleLower.includes('vp')) {
//     return 'departmental and strategic';
//   }

//   if (roleLower.includes('senior')) {
//     return 'senior-level operational and tactical';
//   }

//   return 'operational and tactical';
// }

// /**
//  * Get specific solutions for industry
//  */
// function getSpecificSolutions(industry: string): string {
//   const solutions = {
//     'financial services': 'regulatory compliance automation, risk assessment tools, and customer onboarding optimization',
//     'technology': 'scalable architecture design, security implementation, and performance optimization',
//     'healthcare': 'patient data management, workflow automation, and compliance monitoring',
//     'manufacturing': 'supply chain visibility, quality control systems, and predictive maintenance',
//     'retail': 'customer journey optimization, inventory forecasting, and personalization engines',
//     'business services': 'process standardization, client portal development, and performance analytics'
//   };

//   return solutions[industry] || 'customized solutions that drive measurable business outcomes';
// }

// /**
//  * Generate urgency factors for industry
//  */
// function generateUrgencyFactors(industry: string): string {
//   const urgencyFactors = {
//     'financial services': 'Recent regulatory changes and increasing cybersecurity threats are driving immediate need for modernization.',
//     'technology': 'Rapid market evolution and competitive pressure require swift adaptation and innovation.',
//     'healthcare': 'Evolving patient expectations and regulatory requirements create urgency for digital transformation.',
//     'manufacturing': 'Supply chain disruptions and sustainability mandates necessitate immediate operational improvements.',
//     'retail': 'Changing consumer behaviors and market competition demand rapid response and adaptation.',
//     'business services': 'Client expectations for digital experiences and operational efficiency continue to rise.'
//   };

//   return urgencyFactors[industry] || 'Current market conditions and competitive pressures create a compelling need for immediate action.';
// }
=======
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
>>>>>>> 05f0fa6 (Fix missing exports in enrichmentApi.ts)
