import React, { useState } from 'react';
import { Check, Mail, MoreHorizontal } from 'lucide-react';
import Button from '../ui/Button';
import { Contact } from '../../types';

interface ContactsDataGridProps {
  contacts: Contact[];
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
              leftIcon={<Mail size={16} />}
              onClick={() => onGenerateEmails(selectedContactIds)}
              isLoading={isGeneratingEmails}
            >
              Generate Emails
            </Button>
          )}
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="data-grid w-full">
          <thead>
            <tr>
              <th className="w-10">
                <span className="sr-only">Select</span>
              </th>
              <th 
                className="cursor-pointer"
                onClick={() => handleSort('name')}
              >
                Name
                {sortField === 'name' && (
                  <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
              <th 
                className="cursor-pointer"
                onClick={() => handleSort('email')}
              >
                Email
                {sortField === 'email' && (
                  <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
              <th 
                className="cursor-pointer"
                onClick={() => handleSort('company')}
              >
                Company
                {sortField === 'company' && (
                  <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
              <th 
                className="cursor-pointer"
                onClick={() => handleSort('role')}
              >
                Role
                {sortField === 'role' && (
                  <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
              <th className="w-10">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedContacts.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-500">
                  No contacts found. Import contacts to get started.
                </td>
              </tr>
            ) : (
              sortedContacts.map((contact) => (
                <tr 
                  key={contact.id} 
                  className={selectedContactIds.includes(contact.id) ? 'selected' : ''}
                >
                  <td className="w-10 text-center">
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                      checked={selectedContactIds.includes(contact.id)}
                      onChange={() => toggleSelectContact(contact.id)}
                    />
                  </td>
                  <td>
                    <div className="font-medium">{contact.name}</div>
                  </td>
                  <td>
                    {contact.email === 'Blank' ? (
                      <span className="text-gray-400 italic">Blank</span>
                    ) : (
                      contact.email
                    )}
                  </td>
                  <td>
                    {contact.company === 'Blank' ? (
                      <span className="text-gray-400 italic">Blank</span>
                    ) : (
                      contact.company
                    )}
                  </td>
                  <td>
                    {contact.role === 'Blank' ? (
                      <span className="text-gray-400 italic">Blank</span>
                    ) : (
                      contact.role
                    )}
                  </td>
                  <td>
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