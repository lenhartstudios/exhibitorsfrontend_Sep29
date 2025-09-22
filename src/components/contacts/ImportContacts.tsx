import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { parseSpreadsheet, isValidSpreadsheet } from '../../services/spreadsheetParser';
import { useContactStore } from '../../store/contactStore';
import toast from 'react-hot-toast';
import { normalizeContact } from '../../services/api';
import { Contact } from '../../types';

interface ImportContactsProps {
  listId: string;
  onSuccess?: () => void;
  isProfileIncomplete: boolean;
}

const ImportContacts: React.FC<ImportContactsProps> = ({
  listId,
  onSuccess,
  isProfileIncomplete: isProfileInComplete,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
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

    try {
      const contacts = await parseSpreadsheet(file);

      if (contacts.length === 0) {
        setError('No contacts found in the spreadsheet');
        return;
      }

      const normalizeRetryQueue: [Contact, number][] = [];
      // resolve each Promise individually
      const normalizedContacts: Contact[] = [];
      for (const contact of contacts) {
        try {
          console.log('contact to normalize:', contact);
          await new Promise((resolve) => setTimeout(resolve, 250));
          const normalized = await normalizeContact(contact);
          normalizedContacts.push(normalized);
        } catch (err) {
          console.error('Failed to normalize contact:', contact.id, err);
          normalizeRetryQueue.push([contact, 2]);
        }
      }

      while (normalizeRetryQueue.length > 0) {
        const retryItem = normalizeRetryQueue.shift();
        if (!retryItem) continue;
        const [contact, retriesLeft] = retryItem;
        console.log('retrying contact:', Object.entries(contact));
        console.log('retry attempts left:', retriesLeft);
        if (retriesLeft > 0) {
          try {
            await new Promise((resolve) => setTimeout(resolve, 250));
            const normalized = await normalizeContact(contact);
            normalizedContacts.push(normalized);
          } catch (err) {
            console.error('Failed to normalize contact:', contact.id, err);
            normalizeRetryQueue.push([contact, retriesLeft - 1]);
          }
        }
      }

      if (normalizedContacts.length === 0) {
        setError('Failed to import contacts. Please check your spreadsheet format.');
        return;
      }

      addContactsToList(listId, normalizedContacts);
      setFile(null);

      toast.success(`${normalizedContacts.length} contacts imported successfully`);

      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      console.error('Error importing contacts:', err);
      // Provide more specific error messages based on error type
      if (err instanceof Error) {
        setError(`Failed to import contacts: ${err.message}`);
      } else {
        setError('Failed to import contacts. Please check your spreadsheet format and network connection.');
      }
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
            <Spinner size="lg" className="mb-3" />
            <p className="text-gray-600">Processing spreadsheet...</p>
          </div>
        ) : file ? (
          <div className="py-2">
            <div className="flex items-center justify-center mb-4">
              <FileSpreadsheet size={40} className="text-primary" />
            </div>
            <p className="font-medium mb-1">{file.name}</p>
            <p className="text-sm text-gray-500 mb-4">{(file.size / 1024).toFixed(1)} KB</p>
            <div className="flex justify-center space-x-3">
              <Button variant="outline" onClick={() => setFile(null)}>
                Remove
              </Button>
              <Button disabled={isProfileInComplete} onClick={handleImport}>
                Import Contacts
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-center mb-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <Upload size={24} className="text-primary" />
              </div>
            </div>
            <p className="text-lg font-medium mb-2">Drag & Drop Your Spreadsheet</p>
            <p className="text-gray-500 text-sm mb-4">Upload a spreadsheet (.xlsx, .xls, .csv) with your contacts</p>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => handleFileChange(e.target.files)}
            />
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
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
          <li>Include headers in your spreadsheet</li>
          <li>Common fields: name, email, company, role, profile, notes</li>
          <li>The spreadsheet file size must be smaller than 5MB</li>
        </ul>
      </div>
    </div>
  );
};

export default ImportContacts;
