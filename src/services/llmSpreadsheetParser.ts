/**
 * LLM-powered spreadsheet parser that intelligently handles various column configurations
 */
import * as XLSX from 'xlsx';
import { Contact } from '../types';
import { defaultLLMService } from './llm/llmService';
import { 
  generateSpreadsheetAnalysisPrompt, 
  generateContactParsingPrompt,
  SpreadsheetParsingVariables 
} from './llm/spreadsheetPrompts';

export interface SpreadsheetAnalysis {
  columnMapping: Record<string, string>;
  nameStrategy: {
    type: 'combined' | 'separated' | 'mixed';
    nameColumns: string[];
    extractionMethod: string;
  };
  companyStrategy: {
    primarySource: string;
    secondarySources: string[];
    extractionRules: string[];
  };
  dataQuality: {
    completeness: Record<string, string>;
    issues: string[];
    recommendations: string[];
  };
  parsingInstructions: {
    preprocessing: string[];
    fieldExtraction: Record<string, string>;
    postprocessing: string[];
  };
}

export interface ParsedContact {
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  profile: string;
  notes: string;
  phone?: string;
  website?: string;
  address?: string;
  industry?: string;
  originalData: Record<string, any>;
  extractionNotes: string;
}

/**
 * Parse spreadsheet using LLM intelligence
 */
export async function parseSpreadsheetWithLLM(file: File): Promise<Contact[]> {
  console.log('Starting LLM-powered spreadsheet parsing...', {
    fileName: file.name,
    fileSize: file.size
  });

  try {
    // Step 1: Read the spreadsheet
    const workbookData = await readSpreadsheetFile(file);
    const { headers, rows } = workbookData;
    
    console.log('Spreadsheet data extracted:', {
      headers: headers.length,
      rows: rows.length,
      sampleHeaders: headers.slice(0, 10)
    });

    // Step 2: Analyze spreadsheet structure with LLM
    const analysis = await analyzeSpreadsheetStructure(file.name, headers, rows);
    
    console.log('LLM analysis completed:', {
      columnMapping: Object.keys(analysis.columnMapping).length,
      nameStrategy: analysis.nameStrategy.type,
      companyStrategy: analysis.companyStrategy.primarySource,
      dataQualityIssues: analysis.dataQuality.issues.length
    });

    // Step 3: Parse contacts using LLM guidance
    const contacts = await parseContactsWithLLMGuidance(rows, headers, analysis);
    
    console.log('Contact parsing completed:', {
      totalContacts: contacts.length,
      successfulParses: contacts.filter(c => c.name !== 'Blank').length
    });

    return contacts;
  } catch (error) {
    console.error('LLM spreadsheet parsing failed:', error);
    
    // Fallback to traditional parsing if LLM fails
    console.log('Falling back to traditional parsing...');
    return await parseSpreadsheetTraditional(file);
  }
}

/**
 * Read spreadsheet file and extract raw data
 */
async function readSpreadsheetFile(file: File): Promise<{ headers: string[]; rows: any[][] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to array of arrays for easier processing
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
          header: 1, // Return array of arrays
          raw: true,
          defval: null
        }) as any[][];
        
        if (jsonData.length === 0) {
          throw new Error('No data found in spreadsheet');
        }
        
        // Extract headers and data rows
        const headers = jsonData[0]?.map(h => String(h || '').trim()) || [];
        const rows = jsonData.slice(1).filter(row => 
          row.some(cell => cell !== null && cell !== undefined && cell !== '')
        );
        
        resolve({ headers, rows });
      } catch (error) {
        reject(new Error(`Failed to read spreadsheet: ${error.message}`));
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsBinaryString(file);
  });
}

/**
 * Analyze spreadsheet structure using LLM
 */
async function analyzeSpreadsheetStructure(
  fileName: string,
  headers: string[],
  rows: any[][]
): Promise<SpreadsheetAnalysis> {
  // Prepare sample data for analysis (first 5 rows)
  const sampleRows = rows.slice(0, 5);
  
  const variables: SpreadsheetParsingVariables = {
    fileName,
    headers,
    sampleRows,
    totalRows: rows.length
  };
  
  const prompt = generateSpreadsheetAnalysisPrompt(variables);
  
  console.log('Sending spreadsheet analysis request to LLM...', {
    promptLength: prompt.length,
    headersCount: headers.length,
    sampleRowsCount: sampleRows.length
  });
  
  try {
    const response = await defaultLLMService.generateResponse(prompt);
    
    // Parse JSON response
    const analysisText = response.content.trim();
    
    // Extract JSON from response (handle cases where LLM adds extra text)
    const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in LLM response');
    }
    
    const analysis: SpreadsheetAnalysis = JSON.parse(jsonMatch[0]);
    
    console.log('LLM analysis parsed successfully:', {
      columnMappings: Object.keys(analysis.columnMapping).length,
      nameStrategy: analysis.nameStrategy?.type,
      companyStrategy: analysis.companyStrategy?.primarySource
    });
    
    return analysis;
  } catch (error) {
    console.error('Failed to analyze spreadsheet with LLM:', error);
    throw new Error(`Spreadsheet analysis failed: ${error.message}`);
  }
}

/**
 * Parse contacts using LLM guidance
 */
async function parseContactsWithLLMGuidance(
  rows: any[][],
  headers: string[],
  analysis: SpreadsheetAnalysis
): Promise<Contact[]> {
  const contacts: Contact[] = [];
  const batchSize = 10; // Process contacts in batches to manage API calls
  
  console.log(`Processing ${rows.length} contacts in batches of ${batchSize}...`);
  
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);
    
    console.log(`Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(rows.length / batchSize)}...`);
    
    // Process each contact in the batch
    for (const row of batch) {
      try {
        const rawContactData = createRawContactObject(row, headers);
        const parsedContact = await parseContactWithLLM(rawContactData, analysis);
        
        // Convert to Contact format
        const contact: Contact = {
          id: `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: parsedContact.name || 'Blank',
          firstName: parsedContact.firstName || 'Blank',
          lastName: parsedContact.lastName || 'Blank',
          email: parsedContact.email || 'Blank',
          company: parsedContact.company || 'Blank',
          role: parsedContact.role || 'Blank',
          profile: parsedContact.profile || 'Blank',
          notes: parsedContact.notes || 'Blank',
          // Add any additional fields from original data
          ...parsedContact.originalData
        };
        
        contacts.push(contact);
      } catch (error) {
        console.error(`Failed to parse contact in row ${i + batch.indexOf(row)}:`, error);
        
        // Create a basic contact with available data as fallback
        const fallbackContact = createFallbackContact(row, headers);
        contacts.push(fallbackContact);
      }
    }
    
    // Add delay between batches to respect rate limits
    if (i + batchSize < rows.length) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  return contacts;
}

/**
 * Parse individual contact using LLM
 */
async function parseContactWithLLM(
  rawContactData: Record<string, any>,
  analysis: SpreadsheetAnalysis
): Promise<ParsedContact> {
  const prompt = generateContactParsingPrompt(analysis, rawContactData);
  
  try {
    const response = await defaultLLMService.generateResponse(prompt);
    
    // Parse JSON response
    const responseText = response.content.trim();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error('No valid JSON found in contact parsing response');
    }
    
    const parsedContact: ParsedContact = JSON.parse(jsonMatch[0]);
    
    // Validate required fields
    if (!parsedContact.name && !parsedContact.firstName && !parsedContact.lastName) {
      throw new Error('No name information found in parsed contact');
    }
    
    return parsedContact;
  } catch (error) {
    console.error('Failed to parse contact with LLM:', error);
    throw new Error(`Contact parsing failed: ${error.message}`);
  }
}

/**
 * Create raw contact object from spreadsheet row
 */
function createRawContactObject(row: any[], headers: string[]): Record<string, any> {
  const contactData: Record<string, any> = {};
  
  headers.forEach((header, index) => {
    if (header && row[index] !== null && row[index] !== undefined) {
      contactData[header] = row[index];
    }
  });
  
  return contactData;
}

/**
 * Create fallback contact when LLM parsing fails
 */
function createFallbackContact(row: any[], headers: string[]): Contact {
  const rawData = createRawContactObject(row, headers);
  
  // Use traditional field mapping as fallback
  const contact: Contact = {
    id: `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name: extractFieldValue(rawData, ['name', 'full name', 'contact name']) || 'Blank',
    firstName: extractFieldValue(rawData, ['first name', 'firstname', 'fname']) || 'Blank',
    lastName: extractFieldValue(rawData, ['last name', 'lastname', 'lname']) || 'Blank',
    email: extractFieldValue(rawData, ['email', 'email address', 'emailaddress']) || 'Blank',
    company: extractFieldValue(rawData, ['company', 'organization', 'org']) || 'Blank',
    role: extractFieldValue(rawData, ['role', 'title', 'position', 'job title']) || 'Blank',
    profile: extractFieldValue(rawData, ['profile', 'bio', 'about']) || 'Blank',
    notes: extractFieldValue(rawData, ['notes', 'comments', 'remarks']) || 'Blank',
    // Include all original data
    ...rawData
  };
  
  // If no full name but have first/last, combine them
  if (contact.name === 'Blank' && contact.firstName !== 'Blank' && contact.lastName !== 'Blank') {
    contact.name = `${contact.firstName} ${contact.lastName}`;
  }
  
  return contact;
}

/**
 * Extract field value using multiple possible field names
 */
function extractFieldValue(data: Record<string, any>, fieldNames: string[]): string | null {
  for (const fieldName of fieldNames) {
    // Try exact match
    if (data[fieldName]) {
      return String(data[fieldName]).trim();
    }
    
    // Try case-insensitive match
    const lowerFieldName = fieldName.toLowerCase();
    for (const [key, value] of Object.entries(data)) {
      if (key.toLowerCase() === lowerFieldName && value) {
        return String(value).trim();
      }
    }
  }
  
  return null;
}

/**
 * Fallback to traditional parsing if LLM fails
 */
async function parseSpreadsheetTraditional(file: File): Promise<Contact[]> {
  console.log('Using traditional spreadsheet parsing as fallback...');
  
  // Import the traditional parser
  const { parseSpreadsheet } = await import('./spreadsheetParser');
  return parseSpreadsheet(file);
}

/**
 * Check if LLM parsing is available and configured
 */
export function isLLMParsingAvailable(): boolean {
  try {
    const config = defaultLLMService.getConfig();
    return !!config && Object.keys(config).length > 0;
  } catch {
    return false;
  }
}