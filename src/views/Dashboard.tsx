import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, List, Mail, Users, FileSpreadsheet } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import CreateListModal from '../components/lists/CreateListModal';
import { Contact } from '../types';

const Dashboard: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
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
  
  // Get total contact count across all lists
  const totalContacts = lists.reduce((total, list) => total + list.contacts.length, 0);
  
  // // Get total emails generated
  const totalEmails = allEmailsData.length;
  
  // Get most recent list
  const recentLists = [...lists].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 3);
  
  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <Button 
            leftIcon={<Plus size={16} />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            New List
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <List size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Lists</h2>
            </div>
            <p className="text-3xl font-semibold">{lists.length}</p>
            <Link to="/lists" className="text-sm text-primary mt-2 inline-block">
              View all lists
            </Link>
          </div>
          
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <Users size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Contacts</h2>
            </div>
            <p className="text-3xl font-semibold">{totalContacts}</p>
            <Link to="/contacts" className="text-sm text-primary mt-2 inline-block">
              View all contacts
            </Link>
          </div>
          
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <Mail size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Emails Generated</h2>
            </div>
            <p className="text-3xl font-semibold">{totalEmails}</p>
            <Link to="/emails" className="text-sm text-primary mt-2 inline-block">
              View all emails
            </Link>
          </div>
        </div>
        
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-medium">Recent Lists</h2>
            <Link to="/lists" className="text-sm text-primary">
              View all
            </Link>
          </div>
          
          {recentLists.length === 0 ? (
            <div className="bg-white rounded-lg border p-8 text-center">
              <FileSpreadsheet size={40} className="mx-auto mb-3 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No lists created yet</h3>
              <p className="text-gray-500 mb-4">
                Create your first contact list to get started
              </p>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                Create List
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentLists.map(list => (
                <div key={list.id} className="bg-white rounded-lg border shadow-sm p-4">
                  <h2 className="font-medium mb-2">{list.name}</h2>
                  <p className="text-gray-500 text-sm mb-2">{list.tradeshowName}</p>
                  <p className="text-sm text-gray-500 mb-3">
                  {list.contacts.length} {list.contacts.length ===  1 ? "contact" : "contacts"}
                  </p>
                  <Link 
                    to={`/contacts/${list.id}`}
                    className="text-primary text-sm"
                  >
                    View contacts
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <CreateListModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </AppLayout>
  );
};

export default Dashboard;