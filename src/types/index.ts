export interface Contact {
  // Required contact fields
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  profile: string;
  notes: string;
  // Additional contact fields
  firstName?: string;
  lastName?: string;
  // Enrichment fields
  research?: string;
  enrichedNote?: string;
  // Expanded profile fields
  summary?: string;
  aboutUs?: string;
  meetTheTeam?: string;
  socials?: Record<string, string>;
  // Fields for merged contacts
  originalRecords?: (Contact & { listId: string; listName: string })[];
  mergedFrom?: string[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any; // to hold any fields from imported spreadsheet
}

export interface ContactList {
  id: string;
  name: string;
  description: string;
  tradeshowName: string;
  createdAt: string;
  contacts: Contact[];
}

export interface EmailData {
  data: {
    subject: string;
    body: string;
    footer?: string;
  };
}

export interface GeneratedEmail {
  data: {
    contactId: string;
    emailContent: EmailData;
    lastGeneratedAt: string;
    parameters: EmailGenerationParams;
  };
}

export interface GenerateEmailApiResponse {
  data: {
    subject: string;
    body: string;
  };
}

export interface EmailGenerationParams {
  userCompanyProfile: string;
  userProfile: string;
  tradeshowName: string;
  prospectName: string;
  prospectProfile: string;
  prospectCompany: string;
  prospectEmail: string;
  prospectNotes: string;
  prospectRole: string;
  tone?: 'Formal' | 'Casual' | 'Pirate';
  phrasesToInclude?: string[];
  phrasesToExclude?: string[];
  selectedGreeting?: string;
  selectedCallToAction?: string;
}

export interface EnrichContactApiResponse {
  contactId: string;
  research: string;
}
