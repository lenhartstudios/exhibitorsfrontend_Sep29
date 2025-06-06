import * as XLSX from 'xlsx';
import { Contact } from '../types';

// Field mapping for common variations of column headers
const FIELD_MAPPINGS = {
  name: [
    'name',
    'full name',
    'fullname',
    'contact name',
    'contact_name',
    'person name',
    'person_name'
  ],
  firstName: [
    'first name',
    'firstname',
    'fname',
    'given name',
    'given_name',
    'first',
    'contact first name'
  ],
  lastName: [
    'last name',
    'lastname',
    'lname',
    'surname',
    'family name',
    'family_name',
    'last',
    'contact last name'
  ],
  email: [
    'email',
    'email address',
    'emailaddress',
    'email_address',
    'contact email',
    'work email',
    'business email',
    'primary email'
  ],
  company: [
    'company',
    'company name',
    'organization',
    'organisation',
    'org',
    'business',
    'business name',
    'employer',
    'workplace'
  ],
  role: [
    'role',
    'position',
    'title',
    'job title',
    'jobtitle',
    'job_title',
    'job role',
    'job_role',
    'occupation',
    'job position',
    'job_position'
  ],
  profile: [
    'profile',
    'bio',
    'biography',
    'about',
    'description',
    'background',
    'professional background',
    'experience',
    'linkedin',
    'linkedin profile',
    'linkedin url'
  ],
  notes: [
    'notes',
    'comments',
    'additional info',
    'additional information',
    'extra info',
    'remarks',
    'observations',
    'details'
  ]
};

/**
 * Find the actual column header from the spreadsheet that matches our expected field
 */
function findMatchingHeader(headers: string[], field: keyof typeof FIELD_MAPPINGS): string | undefined {
  const synonyms = FIELD_MAPPINGS[field];
  const normalizedHeaders = headers.map(h => h.toLowerCase().trim());
  
  return synonyms.find(synonym => 
    normalizedHeaders.includes(synonym) || 
    normalizedHeaders.includes(synonym.replace(/\s+/g, '_')) ||
    normalizedHeaders.includes(synonym.replace(/[_\s]+/g, ''))
  );
}

/**
 * Get field value using synonyms
 */
function getFieldValue(row: Record<string, any>, field: keyof typeof FIELD_MAPPINGS): string {
  const headers = Object.keys(row);
  const matchingHeader = findMatchingHeader(headers, field);
  
  if (matchingHeader) {
    const value = row[matchingHeader] || row[matchingHeader.toLowerCase()];
    return String(value || '').trim() || 'Blank';
  }
  
  return 'Blank';
}

/**
 * Normalize contact data fields
 */
function normalizeRow(row: Record<string, any>): Contact {
  // Get name components
  const firstName = getFieldValue(row, 'firstName');
  const lastName = getFieldValue(row, 'lastName');
  let name = getFieldValue(row, 'name');
  
  // If we have first and last name but no full name, combine them
  if (firstName !== 'Blank' && lastName !== 'Blank' && name === 'Blank') {
    name = `${firstName} ${lastName}`;
  }
  // If we have full name but no first/last name, split it
  else if (name !== 'Blank' && (firstName === 'Blank' || lastName === 'Blank')) {
    const nameParts = name.split(' ');
    const derivedFirstName = nameParts[0];
    const derivedLastName = nameParts.slice(1).join(' ');
    
    // Only use derived names if the original fields are blank
    if (firstName === 'Blank') name = derivedFirstName;
    if (lastName === 'Blank') name = derivedLastName;
  }
  
  // Create contact object with required fields for email generation
  const contact: Contact = {
    id: `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name: name,
    firstName: firstName,
    lastName: lastName,
    email: getFieldValue(row, 'email').toLowerCase(),
    company: getFieldValue(row, 'company'),
    role: getFieldValue(row, 'role'),
    profile: getFieldValue(row, 'profile'),
    notes: getFieldValue(row, 'notes'),
  };

  // Add any additional fields from the original row
  return { ...contact, ...row };
}

/**
 * Parse spreadsheet file and extract contact data
 */
export async function parseSpreadsheet(file: File): Promise<Contact[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON with header row
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
          raw: false, // Convert all cells to strings
          defval: 'Blank' // Use 'Blank' for empty cells
        });
        
        if (jsonData.length === 0) {
          throw new Error('No data found in spreadsheet');
        }

        // Normalize each row
        const contacts = jsonData.map(row => normalizeRow(row));
        
        if (contacts.length === 0) {
          throw new Error('Failed to normalize contacts from the spreadsheet');
        }
        
        resolve(contacts);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
}

/**
 * Check if file is a valid spreadsheet
 */
export function isValidSpreadsheet(file: File): boolean {
  const validExtensions = ['.xlsx', '.xls', '.csv'];
  const fileName = file.name.toLowerCase();
  return validExtensions.some(ext => fileName.endsWith(ext));
}