export interface Contact {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  profile: string;
  notes: string;
  // Enrichment fields
  research?: string;
  enrichedNote?: string;
  // Fields for merged contacts
  originalRecords?: (Contact & { listId: string; listName: string })[];
  mergedFrom?: string[];
  // Contact history tracking
  contactHistory?: ContactHistoryEntry[];
  [key: string]: any; // For additional fields from spreadsheet
}

export interface ContactHistoryEntry {
  listId: string;
  listName: string;
  dateAdded: string;
  emailsGenerated: EmailHistoryEntry[];
  notes?: string;
}

export interface EmailHistoryEntry {
  emailId: string;
  generatedAt: string;
  emailContent: string;
  parameters: EmailGenerationParams;
  tone?: 'Formal' | 'Casual' | 'Pirate';
}

export interface ContactList {
  id: string;
  name: string;
  tradeShowName: string;
  createdAt: string;
  contacts: Contact[];
}

export interface GeneratedEmail {
  contactId: string;
  emailContent: string;
  lastGeneratedAt: string;
  parameters: EmailGenerationParams;
}

export interface EmailGenerationParams {
  userCompanyProfile: string;
  userProfile: string;
  prospectName: string;
  prospectProfile: string;
  prospectCompany: string;
  prospectEmail: string;
  prospectNotes: string;
  prospectRole: string;
  userCallToAction?: string;
  userCalendarLink?: string;
  tradeShowName?: string;
  tone?: 'Formal' | 'Casual' | 'Pirate';
  phrasesToInclude?: string[];
  phrasesToExclude?: string[];
}