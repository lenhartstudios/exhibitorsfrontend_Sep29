import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Mail, AlertCircle } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import ImportContacts from '../components/contacts/ImportContacts';
import ContactsDataGrid from '../components/contacts/ContactsDataGrid';
import toast from 'react-hot-toast';

const ContactsView: React.FC = () => {
  const { listId } = useParams<{ listId: string }>();
  const navigate = useNavigate();
  const [isGeneratingEmails, setIsGeneratingEmails] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { getList, generateEmails } = useContactStore();
  
  const list = listId ? getList(listId) : null;
  
  // Redirect if list doesn't exist
  useEffect(() => {
    if (listId && !list) {
      navigate('/lists');
      toast.error('Contact list not found');
    }
  }, [listId, list, navigate]);
  
  if (!list) return null;
  
  const handleGenerateEmails = async (contactIds: string[]) => {
    if (contactIds.length === 0) return;
    
    setIsGeneratingEmails(true);
    setError(null);
    
    try {
      await generateEmails(list.id, contactIds);
      toast.success(`${contactIds.length} emails generated`);
      navigate(`/emails/${list.id}`);
    } catch (error) {
      console.error('Failed to generate emails:', error);
      setError(error.message);
      toast.error('Failed to generate emails');
    } finally {
      setIsGeneratingEmails(false);
    }
  };
  
  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex items-center mb-2">
          <Link to="/lists" className="text-gray-500 hover:text-gray-700 mr-2">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-semibold">{list.name}</h1>
        </div>
        
        <p className="text-gray-600 mb-6">{list.description}</p>
        
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg flex items-start">
            <AlertCircle className="text-error mr-3 mt-0.5 flex-shrink-0" size={18} />
            <div>
              <h3 className="font-medium text-error mb-1">Failed to generate emails</h3>
              <p className="text-sm text-error/80">{error}</p>
            </div>
          </div>
        )}
        
        <div className="flex flex-col md:flex-row gap-6">
          {list.contacts.length === 0 ? (
            <div className="w-full md:w-1/3">
              <ImportContacts listId={list.id} />
            </div>
          ) : (
            <>
              <div className="w-full md:w-3/4">
                <ContactsDataGrid 
                  contacts={list.contacts}
                  onGenerateEmails={handleGenerateEmails}
                  isGeneratingEmails={isGeneratingEmails}
                />
              </div>
              
              <div className="w-full md:w-1/4">
                <div className="bg-white rounded-lg border shadow-sm p-6 mb-4">
                  <div className="flex items-center mb-4">
                    <Users size={20} className="text-primary mr-2" />
                    <h2 className="font-medium">Contacts</h2>
                  </div>
                  <p className="text-3xl font-semibold mb-2">{list.contacts.length}</p>
                  <p className="text-sm text-gray-500">
                    in this list
                  </p>
                </div>
                
                <ImportContacts 
                  listId={list.id} 
                  onSuccess={() => toast.success('Contacts imported successfully')}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default ContactsView;