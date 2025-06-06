import * as XLSX from 'xlsx';
import { Contact } from '../types';

const API_ENDPOINT = import.meta.env.VITE_SUPABASE_URL + '/functions/v1/normalize-csv';

/**
 * Normalize a single row using the API
 */
async function normalizeRow(row: Record<string, any>): Promise<Contact> {
  const formData = new FormData();
  formData.append('headers', JSON.stringify(Object.keys(row)));
  formData.append('row', JSON.stringify(row));

  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    body: formData,
    headers: {
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to normalize row: ${response.statusText}`);
  }

  const normalizedData = await response.json();
  
  return {
    id: `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...normalizedData,
    // Keep original fields as extra data
    ...row
  };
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

        // Normalize each row using the API
        const normalizedContacts = await Promise.all(
          jsonData.map(row => normalizeRow(row))
        );
        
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