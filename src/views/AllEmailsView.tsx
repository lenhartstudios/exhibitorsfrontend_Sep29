import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Users, List, Copy, CheckCircle, Globe, Server, ExternalLink, Plus, Edit2 } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import EmailEditor from '../components/emails/EmailEditor';
import { Contact, GeneratedEmail } from '../types';

const AllEmailsView: React.FC = () => {
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [copiedEmailId, setCopiedEmailId] = useState<string | null>(null);
  const [sortField, setSortField] = useState<'name' | 'company' | 'listName' | 'lastGeneratedAt'>('lastGeneratedAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  const { lists, emails } = useContactStore();
  
  // Aggregate all emails with contact and list information
  const allEmailsData = Object.entries(emails).map(([contactId, emailData]) => {
    // Find the contact and list for this email
    let contact: Contact | null = null;
    let listInfo: { id: string; name: string } | null = null;
    
    for (const list of lists) {
      const foundContact = list.contacts.find(c => c.id === contactId);
      if (foundContact) {
        contact = foundContact;
        listInfo = { id: list.id, name: list.name };
        break;
      }
    }
    
    return {
      contactId,
      emailData,
      contact,
      listInfo
    };
  }).filter(item => item.contact && item.listInfo); // Only include emails with valid contact/list data
  
  // Sort emails
  const sortedEmails = [...allEmailsData].sort((a, b) => {
    let aValue: string | number = '';
    let bValue: string | number = '';
    
    switch (sortField) {
      case 'name':
        aValue = a.contact?.name || '';
        bValue = b.contact?.name || '';
        break;
      case 'company':
        aValue = a.contact?.company || '';
        bValue = b.contact?.company || '';
        break;
      case 'listName':
        aValue = a.listInfo?.name || '';
        bValue = b.listInfo?.name || '';
        break;
      case 'lastGeneratedAt':
        aValue = new Date(a.emailData.lastGeneratedAt).getTime();
        bValue = new Date(b.emailData.lastGeneratedAt).getTime();
        break;
    }
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    } else {
      return sortDirection === 'asc' 
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    }
  });
  
  const totalEmails = allEmailsData.length;
  const totalContacts = lists.reduce((total, list) => total + list.contacts.length, 0);
  const totalLists = lists.length;
  
  const handleCopy = (emailContent: string, contactId: string) => {
    navigator.clipboard.writeText(emailContent);
    setCopiedEmailId(contactId);
    
    setTimeout(() => {
      setCopiedEmailId(null);
    }, 2000);
  };
  
  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
  const selectedEmailData = selectedEmailId ? allEmailsData.find(item => item.contactId === selectedEmailId) : null;
  
  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-semibold">All Generated Emails</h1>
            <p className="text-gray-600 mt-1">
              View and manage all generated emails across your lists
            </p>
          </div>
          <div className="flex space-x-3">
            <Link to="/contacts">
              <Button variant="outline" leftIcon={<Users size={16} />}>
                View Contacts
              </Button>
            </Link>
            <Link to="/lists">
              <Button variant="outline" leftIcon={<List size={16} />}>
                Manage Lists
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <Mail size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Generated Emails</h2>
            </div>
            <p className="text-3xl font-semibold">{totalEmails}</p>
            <p className="text-sm text-gray-500 mt-1">
              from {totalContacts} contacts
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <Users size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Coverage</h2>
            </div>
            <p className="text-3xl font-semibold">
              {totalContacts > 0 ? Math.round((totalEmails / totalContacts) * 100) : 0}%
            </p>
            <p className="text-sm text-gray-500 mt-1">
              of contacts have emails
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <Globe size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Generation Method</h2>
            </div>
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <Globe size={16} className="text-green-600 mr-2" />
                <span className="text-gray-700">API Service</span>
              </div>
              <p className="text-xs text-gray-500">
                AI-powered personalization
              </p>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        {totalEmails === 0 ? (
          <div className="bg-white rounded-lg border shadow-sm p-8 text-center">
            <Mail size={40} className="mx-auto mb-3 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No emails generated yet</h3>
            <p className="text-gray-500 mb-4">
              Generate emails from your contacts to see them here
            </p>
            <Link to="/contacts">
              <Button leftIcon={<Plus size={16} />}>
                Generate Emails
              </Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg border shadow-sm">
            <div className="p-4 border-b">
              <h2 className="font-medium">All Generated Emails ({totalEmails})</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('name')}
                    >
                      Contact
                      {sortField === 'name' && (
                        <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </th>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('company')}
                    >
                      Company
                      {sortField === 'company' && (
                        <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </th>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('listName')}
                    >
                      List
                      {sortField === 'listName' && (
                        <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                      Email Preview
                    </th>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('lastGeneratedAt')}
                    >
                      Generated
                      {sortField === 'lastGeneratedAt' && (
                        <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sortedEmails.map(({ contactId, emailData, contact, listInfo }) => (
                    <tr key={contactId} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div>
                          <div className="font-medium text-gray-900">{contact?.name}</div>
                          <div className="text-sm text-gray-500">{contact?.email}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {contact?.company === 'Blank' ? (
                          <span className="text-gray-400 italic">No company</span>
                        ) : (
                          contact?.company
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {listInfo && (
                          <Link 
                            to={`/emails/${listInfo.id}`}
                            className="text-primary hover:text-primary/80 flex items-center"
                          >
                            {listInfo.name}
                            <ExternalLink size={12} className="ml-1" />
                          </Link>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 max-w-xs">
                        <div className="truncate">
                          {emailData.emailContent.substring(0, 100)}...
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Globe size={12} className="text-green-600 mr-1" />
                          {new Date(emailData.lastGeneratedAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(emailData.lastGeneratedAt).toLocaleTimeString()}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={copiedEmailId === contactId ? <CheckCircle size={14} /> : <Copy size={14} />}
                            onClick={() => handleCopy(emailData.emailContent, contactId)}
                          >
                            {copiedEmailId === contactId ? 'Copied!' : 'Copy'}
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<Edit2 size={14} />}
                            onClick={() => setSelectedEmailId(contactId)}
                          >
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      
      {/* Email Editor Modal */}
      {selectedEmailData && selectedEmailData.contact && (
        <EmailEditor
          contact={selectedEmailData.contact}
          emailData={selectedEmailData.emailData}
          onClose={() => setSelectedEmailId(null)}
        />
      )}
    </AppLayout>
  );
};

export default AllEmailsView;