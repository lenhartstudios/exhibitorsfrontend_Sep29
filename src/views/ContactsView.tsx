import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Mail, AlertCircle, Globe, Server } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import { useContactStore } from '../store/contactStore';
import ImportContacts from '../components/contacts/ImportContacts';
import ContactsDataGrid from '../components/contacts/ContactsDataGrid';
import toast from 'react-hot-toast';
import { Contact } from '../types';
import { useAuth } from '@clerk/clerk-react';

const ContactsView: React.FC = () => {
  const { listId } = useParams<{ listId: string }>();
  const navigate = useNavigate();
  const [isGeneratingEmails, setIsGeneratingEmails] = useState(false);
  const [isEnrichingContacts, setIsEnrichingContacts] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationSource, setGenerationSource] = useState<'api' | 'local' | null>(null);

  const { getToken } = useAuth();
  const {
    getList,
    generateEmails,
    enrichContactsInList,
    deleteContacts,
    lists,
    getUserProfile,
    getUserCompanyProfile,
    setTokenGetter,
  } = useContactStore();

  // Set the token getter in the store
  useEffect(() => {
    setTokenGetter(getToken);
  }, [getToken, setTokenGetter]);

  const list = listId ? getList(listId) : null;

  // @TODO duplicate code
  // Aggregate all contacts from all lists with list information
  const allContacts: (Contact & { listId: string; listName: string })[] = lists.flatMap((list) =>
    list.contacts.map((contact) => ({
      ...contact,
      listId: list.id,
      listName: list.name,
    })),
  );

  // Redirect if list doesn't exist
  useEffect(() => {
    if (listId && !list) {
      navigate('/lists');
      toast.error('Contact list not found');
    }
  }, [listId, list, navigate]);

  const userProfile = getUserProfile();
  const userCompanyProfile = getUserCompanyProfile();

  useEffect(() => {
    if (userProfile.length === 0 || userCompanyProfile.length === 0) {
      setError('Please first set up your profile in Settings');
    }
  }, [userProfile.length, userCompanyProfile.length]);

  if (!list) return null;

  // @TODO repeated in AllContactsView.tsx
  const handleGenerateEmails = async (contactIds: string[]) => {
    if (contactIds.length === 0) return;

    setIsGeneratingEmails(true);
    setError(null);
    setGenerationSource('api'); // Assuming API generation for now

    try {
      // Enrich (summarize), then generate emails for each list
      await enrichContactsInList(list.id, contactIds);
      await generateEmails(list.id, contactIds);
      toast.success(`${contactIds.length} emails generated using API service`);
      navigate(`/emails/${list.id}`);
    } catch (error) {
      console.error('Failed to generate emails:', error);
      setError(error instanceof Error ? error.message : 'Failed to generate emails');
      toast.error('Failed to generate emails');
      throw new Error('Failed to generate emails');
    } finally {
      setIsGeneratingEmails(false);
      setGenerationSource(null);
    }
  };

  // @TODO repeated in AllContactsView.tsx
  const handleEnrichContacts = async (contactIds: string[]) => {
    if (contactIds.length === 0) return;

    setIsEnrichingContacts(true);
    setError(null);

    try {
      // Group contacts by their list ID for batch enrichment
      const contactsByList = contactIds.reduce(
        (acc, contactId) => {
          const contact = allContacts.find((c) => c.id === contactId);
          if (contact) {
            if (!acc[contact.listId]) {
              acc[contact.listId] = [];
            }
            acc[contact.listId].push(contactId);
          }
          return acc;
        },
        {} as Record<string, string[]>,
      );

      // Enrich contacts for each list
      for (const [listId, contactIdsInList] of Object.entries(contactsByList)) {
        await enrichContactsInList(listId, contactIdsInList);
      }

      toast.success(`${contactIds.length} contacts enriched with research and enhanced notes`);
    } catch (error) {
      console.error('Failed to enrich contacts:', error);
      setError(error instanceof Error ? error.message : 'Failed to enrich contacts');
      toast.error('Failed to enrich contacts');
    } finally {
      setIsEnrichingContacts(false);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex items-center mb-2">
          <Link to="/lists" className="text-gray-500 hover:text-gray-700 mr-2 flex items-center">
            <ArrowLeft size={18} /> <h1 className="ml-2 text-2xl font-semibold">Lists</h1>
          </Link>
          <h2 className="text-2xl mx-2">/</h2>
          <h1 className="text-2xl font-semibold">Contacts for {list.name}</h1>
        </div>

        <p className="text-gray-600 mb-6">{list.description}</p>

        {/* Email Generation Status */}
        {isGeneratingEmails && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent mr-3"></div>
              <div className="flex items-center">
                {generationSource === 'api' ? (
                  <>
                    <Globe size={16} className="text-blue-600 mr-2" />
                    <span className="text-blue-800 font-medium">Generating emails using API service...</span>
                  </>
                ) : (
                  <>
                    <Server size={16} className="text-blue-600 mr-2" />
                    <span className="text-blue-800 font-medium">Generating emails using local service...</span>
                  </>
                )}
              </div>
            </div>
            <p className="text-sm text-blue-600 mt-2 ml-8">
              {generationSource === 'api'
                ? 'Using external AI service for personalized email generation'
                : 'Using local templates and processing'}
            </p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg flex items-start">
            <AlertCircle className="text-error mr-3 mt-0.5 flex-shrink-0" size={18} />
            <div>
              {/* <h3 className="font-medium text-error mb-1">{error}</h3> */}
              <p className="text-sm text-error/80">{error}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-6">
          {list.contacts.length === 0 ? (
            // if empty list, show import contacts module
            <div className="w-full md:w-2/3">
              <ImportContacts
                listId={list.id}
                onSuccess={() => console.log('Contacts successfully imported')}
                isProfileIncomplete={userProfile.length === 0 || userCompanyProfile.length === 0}
              />
            </div>
          ) : (
            // if not empty list, show contacts data grid
            <>
              <div className="w-full md:w-3/4">
                <ContactsDataGrid
                  contacts={list.contacts}
                  onGenerateEmails={handleGenerateEmails}
                  onEnrichContacts={handleEnrichContacts}
                  isGeneratingEmails={isGeneratingEmails}
                  isEnrichingContacts={isEnrichingContacts}
                  deleteContacts={deleteContacts}
                  listId={list.id}
                />
              </div>

              <div className="w-full md:w-1/4">
                <div className="bg-white rounded-lg border shadow-sm p-6 mb-4">
                  <div className="flex items-center mb-4">
                    <Users size={20} className="text-primary mr-2" />
                    <h2 className="font-medium">Contacts</h2>
                  </div>
                  <p className="text-3xl font-semibold mb-2">{list.contacts.length}</p>
                  <p className="text-sm text-gray-500">in this list</p>
                </div>

                {/* Email Generation Info */}
                <div className="bg-white rounded-lg border shadow-sm p-6 mb-4">
                  <div className="flex items-center mb-4">
                    <Mail size={20} className="text-primary mr-2" />
                    <h2 className="font-medium">Email Generation</h2>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center text-sm">
                      <Globe size={16} className="text-green-600 mr-2" />
                      <span className="text-gray-700">API Service Available</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Server size={16} className="text-gray-400 mr-2" />
                      <span className="text-gray-500">Local Service (Fallback)</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    Emails use notes when available for better personalization
                  </p>
                </div>
                {/* <ImportContacts 
                  listId={list.id} 
                  onSuccess={() => toast.success('Contacts imported successfully')}
                /> */}
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default ContactsView;
