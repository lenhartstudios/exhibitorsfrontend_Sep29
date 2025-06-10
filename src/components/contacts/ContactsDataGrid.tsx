import React, { useState } from 'react';
import { Check, Mail, MoreHorizontal, Globe, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import { Contact } from '../../types';

interface ContactsDataGridProps {
  contacts: (Contact & { listId?: string; listName?: string })[];
  onGenerateEmails: (contactIds: string[]) => void;
  isGeneratingEmails?: boolean;
}

const ContactsDataGrid: React.FC<ContactsDataGridProps> = ({ 
  contacts, 
  onGenerateEmails,
  isGeneratingEmails = false
}) => {
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<keyof Contact>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  const toggleSelectAll = () => {
    if (selectedContactIds.length === contacts.length) {
      setSelectedContactIds([]);
    } else {
      setSelectedContactIds(contacts.map(contact => contact.id));
    }
  };
  
  const toggleSelectContact = (contactId: string) => {
    if (selectedContactIds.includes(contactId)) {
      setSelectedContactIds(selectedContactIds.filter(id => id !== contactId));
    } else {
      setSelectedContactIds([...selectedContactIds, contactId]);
    }
  };
  
  const handleSort = (field: keyof Contact) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
  const sortedContacts = [...contacts].sort((a, b) => {
    const aValue = a[sortField]?.toString() || '';
    const bValue = b[sortField]?.toString() || '';
    
    if (sortDirection === 'asc') {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });

  // Define core fields in the order we want them displayed
  const coreFields = ['name', 'email', 'company', 'role', 'profile', 'notes'];
  
  // Get all unique field names from contacts, excluding duplicates and internal fields
  const allFields = Array.from(new Set(
    contacts.flatMap(contact => Object.keys(contact))
  )).filter(field => {
    // Exclude internal fields and duplicate variations
    const excludedFields = [
      'id', 'listId', 'listName',
      'firstName', 'lastName', // These are redundant with 'name'
      'first name', 'last name', 'fullname', 'full name', // Common variations
      'emailaddress', 'email address', 'email_address', // Variations of email
      'companyname', 'company name', 'company_name', 'organization', // Variations of company
      'jobtitle', 'job title', 'job_title', 'position', 'title', // Variations of role
      'bio', 'biography', 'about', 'description', 'background' // Variations of profile
    ];
    
    return !excludedFields.includes(field.toLowerCase());
  });
  
  // Combine core fields with any additional unique fields, maintaining order
  const displayFields = [
    ...coreFields.filter(field => allFields.includes(field)),
    ...allFields.filter(field => !coreFields.includes(field))
  ];
  
  // Show list info if we have contacts from multiple lists
  const showListInfo = contacts.some(contact => contact.listName);
  
  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center">
          <label className="inline-flex items-center">
            <input 
              type="checkbox" 
              className="rounded border-gray-300 text-primary focus:ring-primary"
              checked={selectedContactIds.length === contacts.length && contacts.length > 0}
              onChange={toggleSelectAll}
            />
            <span className="ml-2 text-sm font-medium">
              {selectedContactIds.length} selected
            </span>
          </label>
        </div>
        
        <div className="flex items-center space-x-3">
          {selectedContactIds.length > 0 && (
            <Button
              leftIcon={isGeneratingEmails ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                <div className="flex items-center">
                  <Mail size={14} className="mr-1" />
                  <Globe size={12} />
                </div>
              )}
              onClick={() => onGenerateEmails(selectedContactIds)}
              disabled={isGeneratingEmails}
            >
              {isGeneratingEmails ? 'Generating...' : 'Generate Emails (API)'}
            </Button>
          )}
        </div>
      </div>
      
      <div className="overflow-x-auto max-h-[70vh]">
        <table className="w-full border-collapse min-w-max">
          <thead className="sticky top-0 bg-white z-10">
            <tr>
              <th className="w-10 px-4 py-3 border-b bg-gray-50">
                <span className="sr-only">Select</span>
              </th>
              {showListInfo && (
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b bg-gray-50 whitespace-nowrap">
                  List
                </th>
              )}
              {displayFields.map((field) => (
                <th 
                  key={field}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b bg-gray-50 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort(field as keyof Contact)}
                >
                  {field}
                  {sortField === field && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
              ))}
              <th className="w-10 px-4 py-3 border-b bg-gray-50">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedContacts.length === 0 ? (
              <tr>
                <td colSpan={displayFields.length + (showListInfo ? 3 : 2)} className="text-center py-8 text-gray-500">
                  No contacts found. Import contacts to get started.
                </td>
              </tr>
            ) : (
              sortedContacts.map((contact) => (
                <tr 
                  key={contact.id} 
                  className={`hover:bg-gray-50 ${selectedContactIds.includes(contact.id) ? 'bg-primary/5' : ''}`}
                >
                  <td className="w-10 px-4 py-3 text-center">
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                      checked={selectedContactIds.includes(contact.id)}
                      onChange={() => toggleSelectContact(contact.id)}
                    />
                  </td>
                  {showListInfo && (
                    <td className="px-4 py-3 text-sm whitespace-nowrap">
                      {contact.listName && contact.listId ? (
                        <Link 
                          to={`/contacts/${contact.listId}`}
                          className="text-primary hover:text-primary/80 flex items-center"
                        >
                          {contact.listName}
                          <ExternalLink size={12} className="ml-1" />
                        </Link>
                      ) : (
                        <span className="text-gray-400 italic">Unknown</span>
                      )}
                    </td>
                  )}
                  {displayFields.map((field) => (
                    <td key={field} className="px-4 py-3 text-sm whitespace-nowrap">
                      {contact[field] === 'Blank' ? (
                        <span className="text-gray-400 italic">Blank</span>
                      ) : (
                        contact[field]
                      )}
                    </td>
                  ))}
                  <td className="w-10 px-4 py-3">
                    <button className="p-1 rounded-full text-gray-400 hover:text-gray-600">
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContactsDataGrid;