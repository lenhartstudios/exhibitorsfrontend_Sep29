import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Users, List, Globe, Plus } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import EmailsViewToggle from '../components/emails/EmailsViewToggle';
import EmailsDataGrid from '../components/emails/EmailsDataGrid';
import EmailsCardView from '../components/emails/EmailsCardView';
import { Contact } from '../types';

const AllEmailsView: React.FC = () => {
  const [view, setView] = useState<'grid' | 'cards'>('grid');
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
  
  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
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
          <div className="space-y-6">
            {/* View Toggle */}
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700">View:</span>
                <EmailsViewToggle view={view} onViewChange={setView} />
              </div>
              
              {view === 'cards' && (
                <div className="text-sm text-gray-500">
                  {totalEmails} emails • Sorted by {sortField === 'lastGeneratedAt' ? 'date' : sortField} ({sortDirection})
                </div>
              )}
            </div>
            
            {/* Content based on view */}
            {view === 'grid' ? (
              <EmailsDataGrid 
                emailsData={sortedEmails}
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={handleSort}
              />
            ) : (
              <EmailsCardView emailsData={sortedEmails} />
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default AllEmailsView;