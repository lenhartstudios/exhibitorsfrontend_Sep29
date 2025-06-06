import * as XLSX from 'xlsx';
import { Contact } from '../types';

/**
 * Normalize contact data fields
 */
function normalizeRow(row: Record<string, any>): Contact {
  const normalized: Record<string, string> = {};
  
  // Normalize common field variations
  for (const [key, value] of Object.entries(row)) {
    const lowerKey = key.toLowerCase().trim();
    const strValue = String(value).trim();

    // Name fields
    if (lowerKey.includes('first') && lowerKey.includes('name')) {
      normalized.firstName = strValue;
    } else if (lowerKey.includes('last') && lowerKey.includes('name')) {
      normalized.lastName = strValue;
    } else if (lowerKey === 'name' || lowerKey === 'full name') {
      const nameParts = strValue.split(' ');
      normalized.firstName = nameParts[0] || '';
      normalized.lastName = nameParts.slice(1).join(' ') || '';
    }

    // Email field
    if (lowerKey.includes('email') || lowerKey === 'e-mail') {
      normalized.email = strValue.toLowerCase();
    }

    // Phone field
    if (lowerKey.includes('phone') || lowerKey.includes('mobile') || lowerKey.includes('cell')) {
      // Remove non-numeric characters except + for country code
      normalized.phone = strValue.replace(/[^\d+]/g, '');
    }
  }

  // Ensure required fields exist
  const contact: Contact = {
    id: `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    firstName: normalized.firstName || '',
    lastName: normalized.lastName || '',
    email: normalized.email || '',
    phone: normalized.phone || '',
    // Keep original fields as extra data
    ...row
  };

  return contact;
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

        // Normalize each row locally
        const normalizedContacts = jsonData.map(row => normalizeRow(row));
        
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