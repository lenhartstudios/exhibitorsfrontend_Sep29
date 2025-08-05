import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import EmailsViewToggle from '../components/emails/EmailsViewToggle';
import EmailsDataGrid from '../components/emails/EmailsDataGrid';
import EmailCard from '../components/emails/EmailCard';
import toast from 'react-hot-toast';

const EmailsView: React.FC = () => {
  const { listId } = useParams<{ listId: string }>();
  const navigate = useNavigate();
  const [view, setView] = useState<'grid' | 'cards'>('grid');
  const [sortField, setSortField] = useState<'name' | 'company' | 'listName' | 'lastGeneratedAt'>('lastGeneratedAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  const { getList, emails } = useContactStore();
  
  const list = listId ? getList(listId) : null;
  
  // Redirect if list doesn't exist
  useEffect(() => {
    if (listId && !list) {
      navigate('/lists');
      toast.error('Contact list not found');
    }
  }, [listId, list, navigate]);
  
  if (!list) return null;
  
  // Get contacts with generated emails for this specific list
  const contactsWithEmails = list.contacts.filter(contact => emails[contact.id]);
  
  // Format data for the data grid component
  const emailsData = contactsWithEmails.map(contact => ({
    contactId: contact.id,
    emailData: emails[contact.id],
    contact,
    listInfo: { id: list.id, name: list.name }
  }));
  
  // Check if any emails have been generated
  const hasGeneratedEmails = contactsWithEmails.length > 0;
  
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
        <div className="flex items-center mb-2">
          <Link to={`/contacts/${list.id}`} className="text-gray-500 hover:text-gray-700 mr-2 flex items-center">
            <ArrowLeft size={18} /> <h1 className="ml-2 text-2xl font-semibold">Contacts</h1>
          </Link>
          <h2 className="text-2xl mx-2">/</h2>
          <h1 className="text-2xl font-semibold">Emails for {list.name}</h1>
        </div>
        
        {!hasGeneratedEmails ? (
          <div className="bg-white rounded-lg border shadow-sm p-8 text-center">
            <Mail size={40} className="mx-auto mb-3 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No emails generated yet</h3>
            <p className="text-gray-500 mb-4">
              Generate emails from the contacts page
            </p>
            <Button 
              onClick={() => navigate(`/contacts/${list.id}`)}
            >
              Go to Contacts
            </Button>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600">
                {contactsWithEmails.length === 1 ? '1 email generated' : `${contactsWithEmails.length} emails generated`}
              </p>
              
              <div className="flex items-center space-x-4">
                <EmailsViewToggle view={view} onViewChange={setView} />
                <Button 
                  variant="outline"
                  onClick={() => navigate(`/contacts/${list.id}`)}
                >
                  Back to Contacts
                </Button>
              </div>
            </div>
            
            {view === 'grid' ? (
              <EmailsDataGrid 
                emailsData={emailsData}
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={handleSort}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {contactsWithEmails.map(contact => (
                  <EmailCard 
                    key={contact.id}
                    contact={contact}
                    parameters={emails[contact.id].parameters}
                    emailData={emails[contact.id]}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default EmailsView;