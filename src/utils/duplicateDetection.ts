import { Contact } from '../types';

export interface DuplicateGroup {
  id: string;
  contacts: (Contact & { listId: string; listName: string })[];
  matchType: 'exact' | 'similar';
  matchFields: string[];
}

/**
 * Normalize text for comparison (remove extra spaces, convert to lowercase)
 */
function normalizeText(text: string): string {
  if (!text || text === 'Blank') return '';
  return text.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Calculate similarity between two strings using Levenshtein distance
 */
function calculateSimilarity(str1: string, str2: string): number {
  const s1 = normalizeText(str1);
  const s2 = normalizeText(str2);
  
  if (s1 === s2) return 1;
  if (!s1 || !s2) return 0;
  
  const matrix = Array(s2.length + 1).fill(null).map(() => Array(s1.length + 1).fill(null));
  
  for (let i = 0; i <= s1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= s2.length; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= s2.length; j++) {
    for (let i = 1; i <= s1.length; i++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,     // deletion
        matrix[j - 1][i] + 1,     // insertion
        matrix[j - 1][i - 1] + cost // substitution
      );
    }
  }
  
  const maxLength = Math.max(s1.length, s2.length);
  return maxLength === 0 ? 1 : (maxLength - matrix[s2.length][s1.length]) / maxLength;
}

/**
 * Check if two contacts are potential duplicates
 */
function areContactsDuplicates(
  contact1: Contact & { listId: string; listName: string },
  contact2: Contact & { listId: string; listName: string },
  threshold: number = 0.8
): { isDuplicate: boolean; matchType: 'exact' | 'similar'; matchFields: string[] } {
  // Skip if same contact or from same list
  if (contact1.id === contact2.id || contact1.listId === contact2.listId) {
    return { isDuplicate: false, matchType: 'exact', matchFields: [] };
  }
  
  const matchFields: string[] = [];
  let exactMatches = 0;
  let totalComparisons = 0;
  
  // Compare email (exact match required for high confidence)
  const email1 = normalizeText(contact1.email);
  const email2 = normalizeText(contact2.email);
  if (email1 && email2) {
    totalComparisons++;
    if (email1 === email2) {
      exactMatches++;
      matchFields.push('email');
    }
  }
  
  // Compare name (high similarity required)
  const name1 = normalizeText(contact1.name);
  const name2 = normalizeText(contact2.name);
  if (name1 && name2) {
    totalComparisons++;
    const nameSimilarity = calculateSimilarity(name1, name2);
    if (nameSimilarity >= 0.9) {
      exactMatches++;
      matchFields.push('name');
    } else if (nameSimilarity >= threshold) {
      matchFields.push('name (similar)');
    }
  }
  
  // Compare company
  const company1 = normalizeText(contact1.company);
  const company2 = normalizeText(contact2.company);
  if (company1 && company2) {
    totalComparisons++;
    const companySimilarity = calculateSimilarity(company1, company2);
    if (companySimilarity >= 0.95) {
      exactMatches++;
      matchFields.push('company');
    } else if (companySimilarity >= threshold) {
      matchFields.push('company (similar)');
    }
  }
  
  // Compare role/position
  const role1 = normalizeText(contact1.role);
  const role2 = normalizeText(contact2.role);
  if (role1 && role2) {
    totalComparisons++;
    const roleSimilarity = calculateSimilarity(role1, role2);
    if (roleSimilarity >= 0.9) {
      exactMatches++;
      matchFields.push('role');
    } else if (roleSimilarity >= threshold) {
      matchFields.push('role (similar)');
    }
  }
  
  // Determine if it's a duplicate
  const hasEmailMatch = matchFields.includes('email');
  const hasNameMatch = matchFields.includes('name') || matchFields.includes('name (similar)');
  const hasCompanyMatch = matchFields.includes('company') || matchFields.includes('company (similar)');
  
  // High confidence: exact email match OR (name + company match)
  const isHighConfidenceDuplicate = hasEmailMatch || (hasNameMatch && hasCompanyMatch);
  
  // Medium confidence: name match + any other field
  const isMediumConfidenceDuplicate = hasNameMatch && matchFields.length >= 2;
  
  const isDuplicate = isHighConfidenceDuplicate || isMediumConfidenceDuplicate;
  const matchType = exactMatches >= 2 ? 'exact' : 'similar';
  
  return { isDuplicate, matchType, matchFields };
}

/**
 * Find duplicate contacts across all lists
 */
export function findDuplicateContacts(
  contacts: (Contact & { listId: string; listName: string })[]
): DuplicateGroup[] {
  const duplicateGroups: DuplicateGroup[] = [];
  const processedContacts = new Set<string>();
  
  for (let i = 0; i < contacts.length; i++) {
    const contact1 = contacts[i];
    
    // Skip if already processed
    if (processedContacts.has(contact1.id)) continue;
    
    const duplicates: (Contact & { listId: string; listName: string })[] = [contact1];
    const allMatchFields = new Set<string>();
    let groupMatchType: 'exact' | 'similar' = 'similar';
    
    // Compare with all other contacts
    for (let j = i + 1; j < contacts.length; j++) {
      const contact2 = contacts[j];
      
      // Skip if already processed
      if (processedContacts.has(contact2.id)) continue;
      
      const { isDuplicate, matchType, matchFields } = areContactsDuplicates(contact1, contact2);
      
      if (isDuplicate) {
        duplicates.push(contact2);
        matchFields.forEach(field => allMatchFields.add(field));
        if (matchType === 'exact') {
          groupMatchType = 'exact';
        }
      }
    }
    
    // If we found duplicates, create a group
    if (duplicates.length > 1) {
      duplicateGroups.push({
        id: `duplicate-group-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        contacts: duplicates,
        matchType: groupMatchType,
        matchFields: Array.from(allMatchFields)
      });
      
      // Mark all contacts in this group as processed
      duplicates.forEach(contact => processedContacts.add(contact.id));
    }
  }
  
  return duplicateGroups;
}

/**
 * Get duplicate statistics
 */
export function getDuplicateStats(duplicateGroups: DuplicateGroup[]) {
  const totalDuplicates = duplicateGroups.reduce((sum, group) => sum + group.contacts.length, 0);
  const exactDuplicates = duplicateGroups
    .filter(group => group.matchType === 'exact')
    .reduce((sum, group) => sum + group.contacts.length, 0);
  const similarDuplicates = totalDuplicates - exactDuplicates;
  
  return {
    totalGroups: duplicateGroups.length,
    totalDuplicates,
    exactDuplicates,
    similarDuplicates
  };
}