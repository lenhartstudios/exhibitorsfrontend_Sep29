/**
 * LLM prompts for intelligent spreadsheet parsing
 */

export interface SpreadsheetParsingVariables {
  headers: string[];
  sampleRows: any[][];
  totalRows: number;
  fileName: string;
}

/**
 * Prompt for analyzing spreadsheet structure and mapping columns
 */
export const SPREADSHEET_ANALYSIS_PROMPT = `You are an expert data analyst specializing in contact and lead data parsing. Your task is to analyze a spreadsheet and create an intelligent mapping of columns to standardized contact fields.

SPREADSHEET INFORMATION:
- File Name: {fileName}
- Total Rows: {totalRows}
- Headers: {headers}
- Sample Data Rows: {sampleRows}

ANALYSIS REQUIREMENTS:

1. **Column Mapping**: Map each column to the most appropriate standardized field:
   - name (full name)
   - firstName 
   - lastName
   - email
   - company
   - role (job title/position)
   - profile (bio/description)
   - notes
   - phone
   - website
   - address
   - industry
   - [custom field name] (for any unique columns)

2. **Name Handling**: Determine if names are:
   - Combined in one column (e.g., "John Smith")
   - Separated into first/last name columns
   - Multiple name variations present

3. **Company Extraction**: Identify how company information appears:
   - Dedicated company column
   - Mixed with other data (e.g., "John Smith - Acme Corp")
   - In email domains (e.g., john@acme.com)
   - In job titles (e.g., "CEO at Acme Corp")

4. **Data Quality Assessment**: Evaluate:
   - Completeness of each field
   - Data consistency patterns
   - Potential data quality issues
   - Recommended data cleaning steps

5. **Parsing Strategy**: Recommend the best approach for:
   - Extracting company names from various sources
   - Handling name variations and concatenations
   - Dealing with missing or inconsistent data
   - Preserving original data while creating standardized fields

OUTPUT FORMAT:
Provide your analysis as a JSON object with this exact structure:

{
  "columnMapping": {
    "originalColumnName": "standardFieldName",
    ...
  },
  "nameStrategy": {
    "type": "combined" | "separated" | "mixed",
    "nameColumns": ["column1", "column2"],
    "extractionMethod": "description of how to handle names"
  },
  "companyStrategy": {
    "primarySource": "column name or 'email' or 'mixed'",
    "secondarySources": ["list of backup sources"],
    "extractionRules": ["list of rules for company extraction"]
  },
  "dataQuality": {
    "completeness": {
      "fieldName": "percentage or assessment",
      ...
    },
    "issues": ["list of identified data quality issues"],
    "recommendations": ["list of recommended cleaning steps"]
  },
  "parsingInstructions": {
    "preprocessing": ["steps to clean data before parsing"],
    "fieldExtraction": {
      "fieldName": "specific instructions for extracting this field",
      ...
    },
    "postprocessing": ["steps to clean data after parsing"]
  }
}

IMPORTANT GUIDELINES:
- Be specific about extraction methods and rules
- Consider edge cases and data variations
- Prioritize data preservation while standardizing format
- Provide actionable recommendations for data quality improvements
- Handle common business data patterns (titles, company formats, email domains)
- Account for international name formats and company naming conventions

Analyze the provided spreadsheet data and return only the JSON response with your analysis.`;

/**
 * Prompt for parsing individual contact records
 */
export const CONTACT_PARSING_PROMPT = `You are an expert contact data parser. Parse the provided contact record according to the analysis strategy and extract standardized contact information.

PARSING STRATEGY:
{parsingStrategy}

RAW CONTACT DATA:
{rawContactData}

PARSING INSTRUCTIONS:

1. **Name Extraction**:
   - Follow the name strategy from the analysis
   - Handle concatenated names intelligently
   - Preserve original formatting when possible
   - Extract first name, last name, and full name

2. **Company Extraction**:
   - Use primary and secondary sources as identified
   - Extract company names from email domains when needed
   - Clean company names (remove suffixes like Inc., LLC unless part of brand)
   - Handle company names mixed with other data

3. **Email Processing**:
   - Validate email format
   - Extract domain for company inference
   - Handle multiple emails if present

4. **Role/Title Standardization**:
   - Clean job titles and roles
   - Extract company information from titles if needed
   - Standardize common title variations

5. **Data Cleaning**:
   - Remove extra whitespace and formatting
   - Handle "N/A", "NULL", empty values consistently
   - Preserve meaningful data while standardizing format

OUTPUT FORMAT:
Return a JSON object with the parsed contact data:

{
  "name": "Full name of contact",
  "firstName": "First name",
  "lastName": "Last name", 
  "email": "Email address",
  "company": "Company name",
  "role": "Job title/role",
  "profile": "Professional profile/bio",
  "notes": "Additional notes",
  "phone": "Phone number",
  "website": "Website URL",
  "address": "Address",
  "industry": "Industry",
  "originalData": {
    "field1": "original value 1",
    "field2": "original value 2"
  },
  "extractionNotes": "Notes about how data was extracted and any assumptions made"
}

CRITICAL REQUIREMENTS:
- Use "Blank" for any missing or unavailable fields
- Preserve original data in the originalData object
- Be conservative with data interpretation - when in doubt, preserve original format
- Provide clear extraction notes for complex parsing decisions
- Ensure email addresses are valid format
- Clean but don't over-process company names
- Handle edge cases gracefully

Parse the contact data and return only the JSON response.`;

/**
 * Generate spreadsheet analysis prompt with variables
 */
export function generateSpreadsheetAnalysisPrompt(variables: SpreadsheetParsingVariables): string {
  let prompt = SPREADSHEET_ANALYSIS_PROMPT;
  
  // Replace variables
  prompt = prompt.replace('{fileName}', variables.fileName);
  prompt = prompt.replace('{totalRows}', variables.totalRows.toString());
  prompt = prompt.replace('{headers}', JSON.stringify(variables.headers));
  prompt = prompt.replace('{sampleRows}', JSON.stringify(variables.sampleRows));
  
  return prompt;
}

/**
 * Generate contact parsing prompt with strategy and data
 */
export function generateContactParsingPrompt(parsingStrategy: any, rawContactData: any): string {
  let prompt = CONTACT_PARSING_PROMPT;
  
  prompt = prompt.replace('{parsingStrategy}', JSON.stringify(parsingStrategy, null, 2));
  prompt = prompt.replace('{rawContactData}', JSON.stringify(rawContactData, null, 2));
  
  return prompt;
}