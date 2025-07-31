import * as XLSX from 'xlsx';
import { Contact } from '../types';

const NORMALIZE_API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/csv/normalize';

/**
 * Normalize contact data fields
 */
async function normalizeRow(headers: string[], row: string[]): Promise<Contact> {
  // Create FormData instead of JSON
  const formData = new FormData();
  formData.append('headers', headers.join(','));
  formData.append('row', row.join(','));

  const response = await fetch(NORMALIZE_API_ENDPOINT, {
    method: 'POST',
    body: formData, // Send as FormData instead of JSON
  });

  if (!response.ok) throw new Error('Failed to normalize contact: ' + row);

  const data = await response.json();
  // Create contact object with required fields for email generation
  const contact: Contact = {
    id: `contact-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    name: data.prospectName,
    email: data.prospectEmail,
    company: data.prospectCompany,
    role: data.prospectRole,
    profile: data.prospectProfile,
    notes: data.prospectNotes,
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
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const headers = XLSX.utils.sheet_to_json(worksheet, { header: 1, range: 0, raw: true })[0];

        // Convert to JSON with raw values
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          raw: true, // Keep original values
          defval: null, // Use null for empty cells
        });

        if (jsonData.length === 0) {
          throw new Error('No data found in spreadsheet');
        }

        // Ensure each row is a plain object before Object.values
        const rowsAsArrays = jsonData.map((row) => Object.values(row as Record<string, unknown>));

        // Normalize each row (handle async)
        const contactPromises = rowsAsArrays.map((row) => {
          return normalizeRow(headers as string[], row as string[]);
        });

        const contacts = await Promise.all(contactPromises);

        if (contacts.length === 0) {
          throw new Error('Failed to normalize contacts from the spreadsheet');
        }

        resolve(contacts);
      } catch (error) {
        console.error('Error parsing spreadsheet:', error);
        reject(new Error('Failed to parse spreadsheet: ' + (error as Error).message));
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Check if file is a valid spreadsheet
 */
export function isValidSpreadsheet(file: File): boolean {
  const validExtensions = ['.xlsx', '.xls', '.csv'];
  const fileName = file.name.toLowerCase();
  return validExtensions.some((ext) => fileName.endsWith(ext));
}
