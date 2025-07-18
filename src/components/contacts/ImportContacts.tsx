import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { parseSpreadsheet, isValidSpreadsheet } from '../../services/spreadsheetParser';
import { isLLMParsingAvailable } from '../../services/llmSpreadsheetParser';
import { useContactStore } from '../../store/contactStore';
import toast from 'react-hot-toast';

interface ImportContactsProps {
  listId: string;
  onSuccess?: () => void;
}

const ImportContacts: React.FC<ImportContactsProps> = ({ listId, onSuccess }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parsingMethod, setParsingMethod] = useState<'auto' | 'traditional' | 'llm'>('auto');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addContactsToList = useContactStore((state) => state.addContactsToList);
  
  const handleFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const selectedFile = files[0];
    
    if (!isValidSpreadsheet(selectedFile)) {
      setError('Please upload a valid spreadsheet file (.xlsx, .xls, .csv)');
      return;
    }
    
    setFile(selectedFile);
    setError(null);
  };
  
  const handleImport = async () => {
    if (!file) return;
    
    setIsProcessing(true);
    setError(null);
    
    const startTime = Date.now();
    
    try {
      const contacts = await parseSpreadsheet(file);
      
      if (contacts.length === 0) {
        setError('No contacts found in the spreadsheet');
        return;
      }
      
      addContactsToList(listId, contacts);
      setFile(null);
      
      const duration = Date.now() - startTime;
      const method = isLLMParsingAvailable() ? 'AI-powered' : 'traditional';
      
      toast.success(`${contacts.length} contacts imported successfully using ${method} parsing (${(duration / 1000).toFixed(1)}s)`);
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      console.error('Error importing contacts:', err);
      setError(`Failed to import contacts: ${err.message}. Please check your spreadsheet format.`);
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };
  
  return (
    <div className="bg-white rounded-lg border shadow-sm p-6">
      <h2 className="text-lg font-medium mb-4">Import Contacts</h2>
      
      {/* Parsing Method Info */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center mb-2">
          <div className="flex items-center">
            {isLLMParsingAvailable() ? (
              <>
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium text-blue-800">AI-Powered Parsing Enabled</span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium text-blue-800">Traditional Parsing Mode</span>
              </>
            )}
          </div>
        </div>
        <p className="text-xs text-blue-700">
          {isLLMParsingAvailable() 
            ? 'Advanced AI will intelligently parse your spreadsheet, handle complex column layouts, and extract company information from various sources.'
            : 'Using standard column mapping. For advanced parsing features, configure your LLM API key in Settings.'
          }
        </p>
      </div>
      
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center ${
          isDragging ? 'border-primary bg-primary/5' : 'border-gray-300'
        } transition-colors`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isProcessing ? (
          <div className="py-4 flex flex-col items-center">
            <Spinner size="lg\" className="mb-3" />
            <p className="text-gray-600">Processing spreadsheet...</p>
          </div>
        ) : file ? (
          <div className="py-2">
            <div className="flex items-center justify-center mb-4">
              <FileSpreadsheet size={40} className="text-primary" />
            </div>
            <p className="font-medium mb-1">{file.name}</p>
            <p className="text-sm text-gray-500 mb-4">
              {(file.size / 1024).toFixed(1)} KB
            </p>
            <div className="flex justify-center space-x-3">
              <Button
                variant="outline"
                onClick={() => setFile(null)}
              >
                Remove
              </Button>
              <Button
                onClick={handleImport}
              >
                Import Contacts
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-center mb-4">
              <div className={`p-3 rounded-full ${isLLMParsingAvailable() ? 'bg-blue-100' : 'bg-primary/10'}`}>
                <Upload size={24} className={isLLMParsingAvailable() ? 'text-blue-600' : 'text-primary'} />
              </div>
            </div>
            <p className="text-lg font-medium mb-2">Drag & Drop Your Spreadsheet</p>
            <p className="text-gray-500 text-sm mb-4">
              Upload a spreadsheet (.xlsx, .xls, .csv) with your contacts.
              {isLLMParsingAvailable() && (
                <span className="block mt-1 text-blue-600 font-medium">
                  AI will automatically detect and map your columns!
                </span>
              )}
            </p>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => handleFileChange(e.target.files)}
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              Select File
            </Button>
          </>
        )}
      </div>
      
      {error && (
        <div className="mt-4 p-3 bg-error/10 border border-error/20 rounded-md flex items-center text-error">
          <AlertCircle size={16} className="mr-2 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      <div className="mt-6">
        <h3 className="text-sm font-medium mb-2">Tips for best results:</h3>
        <ul className="text-sm text-gray-600 space-y-1 list-disc pl-5">
          {isLLMParsingAvailable() ? (
            <>
              <li>Include descriptive headers in your spreadsheet</li>
              <li>AI can handle various column names and formats automatically</li>
              <li>Company information can be extracted from emails, job titles, or dedicated columns</li>
              <li>Names can be in separate columns (First, Last) or combined</li>
            </>
          ) : (
            <>
              <li>Include headers in your spreadsheet</li>
              <li>Use standard field names: name, email, company, role, profile, notes</li>
              <li>For advanced parsing, configure LLM API key in Settings</li>
            </>
          )}
          <li>Keep your spreadsheet under 5MB</li>
        </ul>
      </div>
    </div>
  );
};

export default ImportContacts;