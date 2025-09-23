import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Globe, Server } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import { useContactStore } from '../store/contactStore';
import ImportContacts from '../components/contacts/ImportContacts';
import ContactsDataGrid from '../components/contacts/ContactsDataGrid';
import EmailPreviewModal from '../components/emails/EmailPreviewModal';
import GreetingDropdown from '../components/ui/GreetingDropdown';
import CallToActionDropdown from '../components/ui/CallToActionDropdown';
import GenerationProfileDropdown from '../components/ui/GenerationProfileDropdown';
import toast from 'react-hot-toast';
import { Contact, GeneratedEmail } from '../types';
import { useAuth } from '@clerk/clerk-react';

const ContactsView: React.FC = () => {
  const { listId } = useParams<{ listId: string }>();
  const navigate = useNavigate();
  const [isGeneratingEmails, setIsGeneratingEmails] = useState(false);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [isEnrichingContacts, setIsEnrichingContacts] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationSource, setGenerationSource] = useState<'api' | 'local' | null>(null);
  const [selectedGreeting, setSelectedGreeting] = useState<string>('');
  const [selectedCallToAction, setSelectedCallToAction] = useState<string>('');
  const [selectedGenerationProfile, setSelectedGenerationProfile] = useState<string>('');
  const [selectedTone, setSelectedTone] = useState<string>('professional');
  const [selectedExclusionList, setSelectedExclusionList] = useState<string>('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewEmail, setPreviewEmail] = useState<GeneratedEmail | null>(null);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [pendingContactIds, setPendingContactIds] = useState<string[]>([]);

  const { getToken } = useAuth();
  const {
    getList,
    generateEmails,
    generatePreviewEmail,
    enrichContactsInList,
    deleteContacts,
    lists,
    generationProfiles,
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

  const selectedProfile = selectedGenerationProfile
    ? generationProfiles.find((p) => p.id === selectedGenerationProfile)
    : generationProfiles[0];
  const isProfileIncomplete =
    !selectedProfile ||
    !selectedProfile.userName.trim() ||
    !selectedProfile.userJobTitle.trim() ||
    !selectedProfile.userCompanyProfile.trim();

  useEffect(() => {
    if (userProfile.length === 0 || userCompanyProfile.length === 0) {
      setError('Please first set up your profile in Settings');
    }
  }, [selectedGenerationProfile, generationProfiles]);

  if (!list) return null;

  // @TODO repeated in AllContactsView.tsx
  const handleGenerateEmails = async (contactIds: string[]) => {
    if (contactIds.length === 0) return;

    // Get the first contact for preview
    const firstContactId = contactIds[0];
    const firstContact = list?.contacts.find((c) => c.id === firstContactId);

    if (!firstContact) {
      toast.error('Contact not found');
      return;
    }

    // Store pending contact IDs for later processing
    setPendingContactIds(contactIds);
    setPreviewContact(firstContact);
    setShowPreviewModal(true);
    setIsGeneratingPreview(true);
    setError(null);

    try {
      // Generate preview email for first contact
      const previewEmailData = await generatePreviewEmail(
        list.id,
        firstContactId,
        selectedGreeting,
        selectedCallToAction,
        selectedGenerationProfile,
      );
      setPreviewEmail(previewEmailData);
    } catch (error) {
      console.error('Failed to generate preview email:', error);
      setError(error instanceof Error ? error.message : 'Failed to generate preview email');
      toast.error('Failed to generate preview email');
      setShowPreviewModal(false);
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleContinueGeneration = async () => {
    if (pendingContactIds.length === 0) return;

    setIsGeneratingEmails(true);
    setError(null);
    setGenerationSource('api'); // Assuming API generation for now
    setShowPreviewModal(false);

    try {
      // If there's only one contact, we already have the preview email
      if (pendingContactIds.length === 1) {
        // Store the preview email in the main emails store
        if (previewEmail && previewContact) {
          // Save the preview email to the store
          const { emails } = useContactStore.getState();
          useContactStore.setState({
            emails: {
              ...emails,
              [previewContact.id]: previewEmail,
            },
          });
          toast.success('Email generated successfully');
        }
      } else {
        // Save the preview email first
        if (previewEmail && previewContact) {
          const { emails } = useContactStore.getState();
          useContactStore.setState({
            emails: {
              ...emails,
              [previewContact.id]: previewEmail,
            },
          });
        }

        // Generate emails for remaining contacts (skip the first one as we already have it)
        const remainingContactIds = pendingContactIds.slice(1);

        if (remainingContactIds.length > 0) {
          // Enrich and generate emails for remaining contacts
          await enrichContactsInList(list.id, remainingContactIds);
          await generateEmails(
            list.id,
            remainingContactIds,
            selectedGreeting,
            selectedCallToAction,
            selectedGenerationProfile,
          );
        }

        toast.success(`${pendingContactIds.length} emails generated using API service`);
      }

      navigate(`/emails/${list.id}`);
    } catch (error) {
      console.error('Failed to generate emails:', error);
      setError(error instanceof Error ? error.message : 'Failed to generate emails');
      toast.error('Failed to generate emails');
    } finally {
      setIsGeneratingEmails(false);
      setGenerationSource(null);
      setPendingContactIds([]);
      setPreviewEmail(null);
      setPreviewContact(null);
    }
  };

  const handleCancelGeneration = () => {
    setShowPreviewModal(false);
    setPendingContactIds([]);
    setPreviewEmail(null);
    setPreviewContact(null);
    setIsGeneratingPreview(false);
  };

  const handleAdjustSettings = () => {
    setShowPreviewModal(false);
    // Keep the pending contact IDs so user can try again
    // Reset preview data
    setPreviewEmail(null);
    setPreviewContact(null);
    setIsGeneratingPreview(false);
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
                isProfileIncomplete={isProfileIncomplete}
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
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Generation Profile</label>
                    <GenerationProfileDropdown
                      value={selectedGenerationProfile}
                      onChange={setSelectedGenerationProfile}
                    />
                  </div>

                  {/* Greeting Dropdown */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Greeting</label>
                    <GreetingDropdown value={selectedGreeting} onChange={setSelectedGreeting} />
                  </div>

                  {/* Call To Action Dropdown */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Call To Action</label>
                    <CallToActionDropdown value={selectedCallToAction} onChange={setSelectedCallToAction} />
                  </div>

                  {/* Tone Dropdown */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tone</label>
                    <select
                      value={selectedTone}
                      onChange={(e) => setSelectedTone(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                    >
                      <option value="professional">Professional (Default)</option>
                      <option value="casual">Casual</option>
                      <option value="formal">Formal</option>
                      <option value="friendly">Friendly</option>
                    </select>
                  </div>

                  {/* Exclusion List Dropdown */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Exclusion List</label>
                    <select
                      value={selectedExclusionList}
                      onChange={(e) => setSelectedExclusionList(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                    >
                      <option value="">Choose an Exclusion List ...</option>
                      <option value="competitors">Competitors</option>
                      <option value="existing-customers">Existing Customers</option>
                      <option value="do-not-contact">Do Not Contact</option>
                    </select>
                  </div>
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

      {/* Email Preview Modal */}
      {showPreviewModal && previewContact && (
        <EmailPreviewModal
          isOpen={showPreviewModal}
          contact={previewContact}
          emailData={previewEmail}
          isGenerating={isGeneratingPreview}
          selectedContactsCount={pendingContactIds.length}
          onContinue={handleContinueGeneration}
          onCancel={handleCancelGeneration}
          onAdjustSettings={handleAdjustSettings}
        />
      )}
    </AppLayout>
  );
};

export default ContactsView;
