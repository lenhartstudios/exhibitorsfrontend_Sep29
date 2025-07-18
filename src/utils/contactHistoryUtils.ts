import { Contact, ContactHistoryEntry, EmailHistoryEntry, ContactList, GeneratedEmail } from '../types';

/**
 * Find contacts with similar email addresses across all lists
 */
export function findContactsByEmail(
  email: string, 
  allLists: ContactList[]
): Array<Contact & { listId: string; listName: string }> {
  if (!email || email === 'Blank') return [];
  
  const normalizedEmail = email.toLowerCase().trim();
  const matchingContacts: Array<Contact & { listId: string; listName: string }> = [];
  
  for (const list of allLists) {
    for (const contact of list.contacts) {
      if (contact.email && contact.email.toLowerCase().trim() === normalizedEmail) {
        matchingContacts.push({
          ...contact,
          listId: list.id,
          listName: list.name
        });
      }
    }
  }
  
  return matchingContacts;
}

/**
 * Find contacts with similar names and companies across all lists
 */
export function findSimilarContacts(
  contact: Contact,
  allLists: ContactList[]
): Array<Contact & { listId: string; listName: string; similarity: number }> {
  const similarContacts: Array<Contact & { listId: string; listName: string; similarity: number }> = [];
  
  const contactName = normalizeText(contact.name);
  const contactCompany = normalizeText(contact.company);
  
  for (const list of allLists) {
    for (const listContact of list.contacts) {
      if (listContact.id === contact.id) continue; // Skip same contact
      
      const similarity = calculateContactSimilarity(contact, listContact);
      
      if (similarity > 0.7) { // 70% similarity threshold
        similarContacts.push({
          ...listContact,
          listId: list.id,
          listName: list.name,
          similarity
        });
      }
    }
  }
  
  // Sort by similarity (highest first)
  return similarContacts.sort((a, b) => b.similarity - a.similarity);
}

/**
 * Build contact history from existing contacts and emails
 */
export function buildContactHistory(
  contact: Contact,
  allLists: ContactList[],
  allEmails: Record<string, GeneratedEmail>
): ContactHistoryEntry[] {
  const history: ContactHistoryEntry[] = [];
  
  // Find all instances of this contact across lists (by email)
  const contactInstances = findContactsByEmail(contact.email, allLists);
  
  // Also find similar contacts (by name/company)
  const similarContacts = findSimilarContacts(contact, allLists);
  
  // Combine and deduplicate
  const allRelatedContacts = [...contactInstances, ...similarContacts];
  const uniqueContacts = deduplicateContacts(allRelatedContacts);
  
  for (const relatedContact of uniqueContacts) {
    // Find emails generated for this contact
    const emailsGenerated: EmailHistoryEntry[] = [];
    
    if (allEmails[relatedContact.id]) {
      const emailData = allEmails[relatedContact.id];
      emailsGenerated.push({
        emailId: relatedContact.id,
        generatedAt: emailData.lastGeneratedAt,
        emailContent: emailData.emailContent,
        parameters: emailData.parameters,
        tone: emailData.parameters.tone
      });
    }
    
    // Create history entry
    const historyEntry: ContactHistoryEntry = {
      listId: relatedContact.listId,
      listName: relatedContact.listName,
      dateAdded: getContactAddedDate(relatedContact, allLists),
      emailsGenerated,
      notes: relatedContact.notes && relatedContact.notes !== 'Blank' ? relatedContact.notes : undefined
    };
    
    history.push(historyEntry);
  }
  
  // Sort by date added (most recent first)
  return history.sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());
}

/**
 * Generate contact history summary for research prompts
 */
export function generateContactHistorySummary(history: ContactHistoryEntry[]): string {
  if (!history || history.length === 0) {
    return 'No previous contact history found in the system.';
  }
  
  let summary = `CONTACT HISTORY ACROSS LISTS:\n\n`;
  
  // Group by list
  const listGroups = groupHistoryByList(history);
  
  for (const [listName, entries] of Object.entries(listGroups)) {
    const entry = entries[0]; // Take the first entry for each list
    summary += `• List: "${listName}"\n`;
    summary += `  - Added: ${formatDate(entry.dateAdded)}\n`;
    
    if (entry.notes) {
      summary += `  - Original Notes: ${entry.notes.substring(0, 200)}${entry.notes.length > 200 ? '...' : ''}\n`;
    }
    
    if (entry.emailsGenerated.length > 0) {
      summary += `  - Emails Generated: ${entry.emailsGenerated.length}\n`;
      
      for (const email of entry.emailsGenerated) {
        summary += `    * Generated: ${formatDate(email.generatedAt)}\n`;
        summary += `    * Tone: ${email.tone || 'Standard'}\n`;
        summary += `    * Preview: ${email.emailContent.substring(0, 150)}...\n`;
      }
    } else {
      summary += `  - Emails Generated: None\n`;
    }
    
    summary += '\n';
  }
  
  // Add summary statistics
  const totalEmails = history.reduce((sum, entry) => sum + entry.emailsGenerated.length, 0);
  const totalLists = Object.keys(listGroups).length;
  
  summary += `SUMMARY:\n`;
  summary += `- Appeared in ${totalLists} different list${totalLists !== 1 ? 's' : ''}\n`;
  summary += `- Total emails generated: ${totalEmails}\n`;
  summary += `- First contact: ${formatDate(history[history.length - 1]?.dateAdded)}\n`;
  summary += `- Most recent: ${formatDate(history[0]?.dateAdded)}\n`;
  
  return summary;
}

/**
 * Update contact with history when adding to a new list
 */
export function updateContactWithHistory(
  contact: Contact,
  allLists: ContactList[],
  allEmails: Record<string, GeneratedEmail>
): Contact {
  const history = buildContactHistory(contact, allLists, allEmails);
  
  return {
    ...contact,
    contactHistory: history
  };
}

// Helper functions

function normalizeText(text: string): string {
  if (!text || text === 'Blank') return '';
  return text.toLowerCase().trim().replace(/\s+/g, ' ');
}

function calculateContactSimilarity(contact1: Contact, contact2: Contact): number {
  let score = 0;
  let factors = 0;
  
  // Name similarity (high weight)
  if (contact1.name && contact2.name && contact1.name !== 'Blank' && contact2.name !== 'Blank') {
    const nameSimilarity = calculateStringSimilarity(normalizeText(contact1.name), normalizeText(contact2.name));
    score += nameSimilarity * 0.4;
    factors += 0.4;
  }
  
  // Email similarity (highest weight)
  if (contact1.email && contact2.email && contact1.email !== 'Blank' && contact2.email !== 'Blank') {
    const emailSimilarity = normalizeText(contact1.email) === normalizeText(contact2.email) ? 1 : 0;
    score += emailSimilarity * 0.5;
    factors += 0.5;
  }
  
  // Company similarity (medium weight)
  if (contact1.company && contact2.company && contact1.company !== 'Blank' && contact2.company !== 'Blank') {
    const companySimilarity = calculateStringSimilarity(normalizeText(contact1.company), normalizeText(contact2.company));
    score += companySimilarity * 0.1;
    factors += 0.1;
  }
  
  return factors > 0 ? score / factors : 0;
}

function calculateStringSimilarity(str1: string, str2: string): number {
  if (str1 === str2) return 1;
  if (!str1 || !str2) return 0;
  
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  
  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + cost
      );
    }
  }
  
  const maxLength = Math.max(str1.length, str2.length);
  return maxLength === 0 ? 1 : (maxLength - matrix[str2.length][str1.length]) / maxLength;
}

function deduplicateContacts(
  contacts: Array<Contact & { listId: string; listName: string }>
): Array<Contact & { listId: string; listName: string }> {
  const seen = new Set<string>();
  const unique: Array<Contact & { listId: string; listName: string }> = [];
  
  for (const contact of contacts) {
    const key = `${contact.listId}-${contact.id}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(contact);
    }
  }
  
  return unique;
}

function getContactAddedDate(
  contact: Contact & { listId: string; listName: string },
  allLists: ContactList[]
): string {
  // Try to find the list creation date as a proxy for when contact was added
  const list = allLists.find(l => l.id === contact.listId);
  return list?.createdAt || new Date().toISOString();
}

function groupHistoryByList(history: ContactHistoryEntry[]): Record<string, ContactHistoryEntry[]> {
  return history.reduce((groups, entry) => {
    if (!groups[entry.listName]) {
      groups[entry.listName] = [];
    }
    groups[entry.listName].push(entry);
    return groups;
  }, {} as Record<string, ContactHistoryEntry[]>);
}

function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return 'Unknown date';
  }
}