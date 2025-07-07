import * as XLSX from 'xlsx';
import { Contact } from '../types';
import { parseSpreadsheetWithLLM, isLLMParsingAvailable } from './llmSpreadsheetParser';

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
  
  // First try exact matches
  for (const header of headers) {
    const normalizedHeader = header.toLowerCase().trim();
    if (synonyms.includes(normalizedHeader)) {
      return header;
    }
  }
  
  // Then try variations
  for (const header of headers) {
    const normalizedHeader = header.toLowerCase().trim();
    for (const synonym of synonyms) {
      if (
        normalizedHeader === synonym.replace(/\s+/g, '_') ||
        normalizedHeader === synonym.replace(/[_\s]+/g, '') ||
        normalizedHeader.includes(synonym)
      ) {
        return header;
      }
    }
  }
  
  return undefined;
}

/**
 * Get field value using synonyms, with proper type handling
 */
function getFieldValue(row: Record<string, any>, field: keyof typeof FIELD_MAPPINGS): string {
  const headers = Object.keys(row);
  const matchingHeader = findMatchingHeader(headers, field);
  
  if (matchingHeader) {
    const value = row[matchingHeader];
    
    // Handle different value types
    if (value === null || value === undefined || value === '') {
      return 'Blank';
    }
    
    if (typeof value === 'number') {
      return value.toString();
    }
    
    if (typeof value === 'boolean') {
      return value ? 'true' : 'false';
    }
    
    return String(value).trim() || 'Blank';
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
    name: name === 'Blank' && firstName !== 'Blank' ? firstName : name,
    firstName: firstName,
    lastName: lastName,
    email: getFieldValue(row, 'email').toLowerCase(),
    company: getFieldValue(row, 'company'),
    role: getFieldValue(row, 'role'),
    profile: getFieldValue(row, 'profile'),
    notes: getFieldValue(row, 'notes'),
  };

  // Add any additional fields from the original row as extras
  const extras = Object.entries(row).reduce((acc, [key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      acc[key] = String(value);
    }
    return acc;
  }, {} as Record<string, string>);

  return { ...contact, ...extras };
}

/**
 * Parse spreadsheet file and extract contact data
 * Uses LLM-powered parsing when available, falls back to traditional parsing
 */
export async function parseSpreadsheet(file: File): Promise<Contact[]> {
  console.log('Starting spreadsheet parsing...', {
    fileName: file.name,
    fileSize: file.size,
    llmAvailable: isLLMParsingAvailable()
  });
  
  // Try LLM-powered parsing first if available
  if (isLLMParsingAvailable()) {
    try {
      console.log('Attempting LLM-powered spreadsheet parsing...');
      const contacts = await parseSpreadsheetWithLLM(file);
      console.log('LLM parsing successful:', { contactCount: contacts.length });
      return contacts;
    } catch (error) {
      console.warn('LLM parsing failed, falling back to traditional parsing:', error.message);
      // Continue to traditional parsing below
    }
  } else {
    console.log('LLM not available, using traditional parsing...');
  }
  
  // Traditional parsing as fallback
  return parseSpreadsheetTraditional(file);
}

/**
 * Traditional spreadsheet parsing (original implementation)
 */
export async function parseSpreadsheetTraditional(file: File): Promise<Contact[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON with raw values
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
          raw: true, // Keep original values
          defval: null // Use null for empty cells
        });
        
        if (jsonData.length === 0) {
          throw new Error('No data found in spreadsheet');
        }

        // Normalize each row
        const contacts = jsonData.map(row => normalizeRow(row as Record<string, any>));
        
        if (contacts.length === 0) {
          throw new Error('Failed to normalize contacts from the spreadsheet');
        }
        
        resolve(contacts);
      } catch (error) {
        console.error('Error parsing spreadsheet:', error);
        reject(new Error('Failed to parse spreadsheet: ' + error.message));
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