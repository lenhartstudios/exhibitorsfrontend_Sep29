import * as XLSX from 'xlsx';
import { Contact } from '../types';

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
        
        // Map to Contact objects
        const contacts: Contact[] = jsonData.map((row: any, index) => {
          // Normalize field names (case-insensitive)
          const normalizedRow = Object.keys(row).reduce((acc, key) => {
            acc[key.toLowerCase()] = row[key];
            return acc;
          }, {} as Record<string, any>);
          
          // Handle various name field formats
          let name = 'Blank';
          
          // Try to extract first and last name
          const firstName = 
            normalizedRow['first name'] || 
            normalizedRow['firstname'] || 
            normalizedRow['fname'] ||
            normalizedRow['given name'] ||
            '';
            
          const lastName = 
            normalizedRow['last name'] || 
            normalizedRow['lastname'] || 
            normalizedRow['lname'] ||
            normalizedRow['surname'] ||
            normalizedRow['family name'] ||
            '';
          
          // If we have both first and last name, combine them
          if (firstName && lastName) {
            name = `${firstName} ${lastName}`;
          } else {
            // Fall back to full name fields if available
            name = normalizedRow.name || 
                   normalizedRow.fullname || 
                   normalizedRow['full name'] ||
                   'Blank';
          }
          
          // Extract known fields with fallbacks
          const contact: Contact = {
            id: `contact-${Date.now()}-${index}`,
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
          };
          
          // Add all original fields as extras
          return { ...contact, ...row };
        });
        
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