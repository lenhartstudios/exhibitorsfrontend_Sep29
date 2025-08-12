import * as XLSX from 'xlsx';
import { Contact } from '../types';

/**
 * Check if a header indicates a date or timestamp column
 */
function isDateHeader(header: string): boolean {
  const dateKeywords = [
    'date',
    'time',
    'timestamp',
    'created',
    'updated',
    'start',
    'end',
    'due',
    'deadline',
    'schedule',
    'appointment',
    'meeting',
    'scan date',
    'scan time',
    'scan timestamp',
    'scan created',
    'scan updated',
    'scan start',
    'scan end',
    'generated at',
    'generated date',
    'generated time',
    'generated timestamp',
    'generated created',
    'generated updated',
    'generated start',
    'generation date',
    'generation time',
    'generation timestamp',
    'generation created',
    'generation updated',
    'generation start',
    'generation end',
    'generation due',
  ];

  const normalizedHeader = header.toLowerCase().replace(/[^a-z]/g, ' ');
  return dateKeywords.some((keyword) => normalizedHeader.includes(keyword));
}

/**
 * Convert value to datetime string for locale
 */
function convertToDateTime(value: unknown): string | null {
  if (!value) return null;

  try {
    // Handle Excel date numbers (days since 1900-01-01)
    if (typeof value === 'number' && value > 1000) {
      const date = new Date((value - 25569) * 86400 * 1000);
      return date.toLocaleString();
    }

    // Handle string dates
    if (typeof value === 'string') {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toLocaleString();
      }
    }

    // Handle Date objects
    if (value instanceof Date) {
      return value.toLocaleString();
    }

    return String(value);
  } catch (error) {
    console.warn('Failed to convert value to datetime:', value, error);
    return String(value);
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
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const headers = XLSX.utils.sheet_to_json(worksheet, { header: 1, range: 0, raw: true })[0] as string[];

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

        // Make each row a contact
        const contactPromises = rowsAsArrays.map((row) => {
          const contact: Contact = {
            id: `contact-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            name: '',
            email: '',
            company: '',
            role: '',
            profile: '',
            notes: '',
            research: '',
          };

          for (let i = 0; i < headers.length; i++) {
            // Standardize headers to map common variations to Contact fields
            const headerMap: Record<string, string> = {
              name: 'name',
              'full name': 'name',
              'contact name': 'name',
              firstname: 'firstName',
              'first name': 'firstName',
              lastname: 'lastName',
              'last name': 'lastName',
              email: 'email',
              'e-mail': 'email',
              'email address': 'email',
              company: 'company',
              'company name': 'company',
              organization: 'company',
              org: 'company',
              role: 'role',
              title: 'role',
              position: 'role',
              profile: 'profile',
              // linkedin: 'profile',
              // 'linkedin url': 'profile',
              // 'linkedin profile': 'profile',
              notes: 'notes',
              note: 'notes',
              research: 'research',
              'enriched note': 'enrichedNote',
            };
            const rawHeader = headers[i]?.toString().trim().toLowerCase();
            const header = headerMap[rawHeader] || rawHeader;
            const value = row[i];

            if (header && value) {
              // Check if this is a date column and convert accordingly
              if (isDateHeader(header)) {
                const dateTimeValue = convertToDateTime(value);
                if (dateTimeValue) {
                  contact[header] = dateTimeValue;
                }
              } else {
                contact[header] = value as string;
              }
            }
          }
          return contact;
        });

        const contacts = await Promise.all(contactPromises);

        if (contacts.length === 0) {
          console.error('Failed to normalize contacts from the spreadsheet');
          return [];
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
  const fileSizeLimit = 5 * 1024 * 1024; // 10MB
  const fileName = file.name.toLowerCase();
  return validExtensions.some((ext) => fileName.endsWith(ext)) && file.size <= fileSizeLimit;
}
