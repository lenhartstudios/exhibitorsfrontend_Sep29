import * as XLSX from 'xlsx';
import { Contact } from '../types';

/**
 * Normalize a single row of CSV data locally
 */
function normalizeRow(row: Record<string, any>): Contact {
  // Normalize field names (case-insensitive)
  const normalizedRow = Object.keys(row).reduce((acc, key) => {
    acc[key.toLowerCase()] = row[key];
    return acc;
  }, {} as Record<string, any>);

  // Handle various name field formats
  let firstName = 
    normalizedRow['first name'] || 
    normalizedRow['firstname'] || 
    normalizedRow['fname'] ||
    normalizedRow['given name'] ||
    '';
    
  let lastName = 
    normalizedRow['last name'] || 
    normalizedRow['lastname'] || 
    normalizedRow['lname'] ||
    normalizedRow['surname'] ||
    normalizedRow['family name'] ||
    '';

  // If we have both first and last name, combine them
  let name = firstName && lastName 
    ? `${firstName} ${lastName}`
    : normalizedRow.name || 
      normalizedRow.fullname || 
      normalizedRow['full name'] ||
      'Blank';

  // If we only have full name, try to split it
  if (name !== 'Blank' && (!firstName || !lastName)) {
    const nameParts = name.split(' ');
    firstName = firstName || nameParts[0] || 'Blank';
    lastName = lastName || nameParts.slice(1).join(' ') || 'Blank';
  }

  return {
    id: `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    firstName: firstName || 'Blank',
    lastName: lastName || 'Blank',
    email: normalizedRow.email || 
           normalizedRow.emailaddress || 
           normalizedRow['email address'] || 
           'Blank',
    company: normalizedRow.company || 
            normalizedRow.organization || 
            normalizedRow.companyname || 
            'Blank',
    role: normalizedRow.role || 
          normalizedRow.position || 
          normalizedRow.title || 
          normalizedRow.jobtitle || 
          'Blank',
    profile: normalizedRow.profile || 
            normalizedRow.bio || 
            normalizedRow.about || 
            'Blank',
    notes: normalizedRow.notes || 'Blank',
    ...row // Keep original fields
  };
}

/**
 * Parse spreadsheet file and extract contact data
 */
export async function parseSpreadsheet(file: File): Promise<Contact[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        if (jsonData.length === 0) {
          throw new Error('No data found in spreadsheet');
        }

        // Normalize each row locally
        const normalizedContacts = jsonData.map((row) => normalizeRow(row));
        
        if (normalizedContacts.length === 0) {
          throw new Error('Failed to normalize any contacts from the spreadsheet');
        }
        
        resolve(normalizedContacts);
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