import * as XLSX from 'xlsx';
import { Contact } from '../types';

const NORMALIZE_API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/csv/normalize';
const API_KEY = import.meta.env.VITE_API_KEY;

/**
 * Normalize a single row of CSV data using the API
 */
async function normalizeRow(headers: string[], row: Record<string, any>): Promise<Contact> {
  try {
    const formData = new FormData();
    formData.append('headers', JSON.stringify(headers));
    formData.append('row', JSON.stringify(row));

    const response = await fetch(NORMALIZE_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error (${response.status}): ${errorText}`);
    }

    const normalizedData = await response.json();
    
    if (!normalizedData || typeof normalizedData !== 'object') {
      throw new Error('Invalid response format from normalization API');
    }

    return {
      id: `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: normalizedData.name || 'Blank',
      firstName: normalizedData.firstName || 'Blank',
      lastName: normalizedData.lastName || 'Blank',
      email: normalizedData.email || 'Blank',
      company: normalizedData.company || 'Blank',
      role: normalizedData.role || 'Blank',
      profile: normalizedData.profile || 'Blank',
      notes: normalizedData.notes || 'Blank',
      ...normalizedData
    };
  } catch (error) {
    console.error('Row normalization error:', error);
    throw new Error(`Failed to normalize row: ${error.message}`);
  }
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
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        if (jsonData.length === 0) {
          throw new Error('No data found in spreadsheet');
        }

        // Get headers from first row
        const headers = Object.keys(jsonData[0]);

        // Normalize each row through the API
        const normalizedContacts: Contact[] = [];
        const errors: Array<{ row: number; error: string }> = [];
        
        for (let i = 0; i < jsonData.length; i++) {
          try {
            const normalizedContact = await normalizeRow(headers, jsonData[i]);
            normalizedContacts.push(normalizedContact);
          } catch (error) {
            errors.push({ row: i + 1, error: error.message });
          }
        }

        if (errors.length > 0) {
          console.error('Some rows failed to normalize:', errors);
        }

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