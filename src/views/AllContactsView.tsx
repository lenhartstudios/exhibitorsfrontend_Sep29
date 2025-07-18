import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Mail, AlertCircle, Globe, Server, List, Plus, Search, Sparkles } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import ContactsDataGrid from '../components/contacts/ContactsDataGrid';
import DuplicateContactsPanel from '../components/contacts/DuplicateContactsPanel';
import toast from 'react-hot-toast';
import { Contact } from '../types';
import { findDuplicateContacts, getDuplicateStats } from '../utils/duplicateDetection';

const AllContactsView: React.FC = () => {
  const [isGeneratingEmails, setIsGeneratingEmails] = useState(false);
  const [isEnrichingContacts, setIsEnrichingContacts] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationSource, setGenerationSource] = useState<'api' | 'local' | null>(null);
  const [showDuplicates, setShowDuplicates] = useState(true);
  
  const { lists, generateEmails, enrichContactsInList, isGroupIgnored } = useContactStore();
  
  // Aggregate all contacts from all lists with list information
  const allContacts: (Contact & { listId: string; listName: string })[] = lists.flatMap(list => 
    list.contacts.map(contact => ({
      ...contact,
      listId: list.id,
      listName: list.name
    }))
  );
  
  // Find duplicate contacts
  const duplicateGroups = useMemo(() => {
    return findDuplicateContacts(allContacts);
  }, [allContacts]);
  
  // Filter out ignored groups for stats
  const visibleDuplicateGroups = duplicateGroups.filter(group => !isGroupIgnored(group.id));
  
  const duplicateStats = useMemo(() => {
    return getDuplicateStats(visibleDuplicateGroups);
  }, [visibleDuplicateGroups]);
  
  const totalContacts = allContacts.length;
  const totalLists = lists.length;
  const enrichedContacts = allContacts.filter(contact => contact.research || contact.enrichedNote).length;
  
  const handleGenerateEmails = async (contactIds: string[]) => {
    if (contactIds.length === 0) return;
    
    setIsGeneratingEmails(true);
    setError(null);
    setGenerationSource('api');
    
    try {
      // Group contacts by their list ID for batch generation
      const contactsByList = contactIds.reduce((acc, contactId) => {
        const contact = allContacts.find(c => c.id === contactId);
        if (contact) {
          if (!acc[contact.listId]) {
            acc[contact.listId] = [];
          }
          acc[contact.listId].push(contactId);
        }
        return acc;
      }, {} as Record<string, string[]>);
      
      // Generate emails for each list
      for (const [listId, contactIdsInList] of Object.entries(contactsByList)) {
        const list = lists.find(l => l.id === listId);
        await generateEmails(listId, contactIdsInList, list?.tradeShowName);
      }
      
      toast.success(`${contactIds.length} emails generated using API service`);
    } catch (error) {
      console.error('Failed to generate emails:', error);
      setError(error.message);
      toast.error('Failed to generate emails');
    } finally {
      setIsGeneratingEmails(false);
      setGenerationSource(null);
    }
  };
  
  const handleEnrichContacts = async (contactIds: string[]) => {
    if (contactIds.length === 0) return;
    
    setIsEnrichingContacts(true);
    setError(null);
    
    try {
      // Group contacts by their list ID for batch enrichment
      const contactsByList = contactIds.reduce((acc, contactId) => {
        const contact = allContacts.find(c => c.id === contactId);
        if (contact) {
          if (!acc[contact.listId]) {
            acc[contact.listId] = [];
          }
          acc[contact.listId].push(contactId);
        }
        return acc;
      }, {} as Record<string, string[]>);
      
      // Enrich contacts for each list
      for (const [listId, contactIdsInList] of Object.entries(contactsByList)) {
        // Use LLM-powered enrichment with rate limiting
        await enrichContactsInList(listId, contactIdsInList, { enableRealLLM: true, fallbackToMock: false });
      }
      
      toast.success(`${contactIds.length} contacts enriched with research and enhanced notes`);
    } catch (error) {
      console.error('Failed to enrich contacts:', error);
      setError(error.message);
      
      // Provide more specific error messages
      if (error.message.includes('quota')) {
        toast.error('API quota exceeded. Please check your billing and usage limits.');
      } else if (error.message.includes('rate limit')) {
        toast.error('Rate limit reached. The system will automatically retry with delays.');
      } else {
        toast.error(`Failed to enrich contacts: ${error.message}`);
      }
    } finally {
      setIsEnrichingContacts(false);
    }
  };
  
  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-semibold">All Contacts</h1>
            <p className="text-gray-600 mt-1">
              View and manage contacts from all your lists
            </p>
          </div>
          <Link to="/lists">
            <Button variant="outline" leftIcon={<List size={16} />}>
              Manage Lists
            </Button>
          </Link>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <Users size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Total Contacts</h2>
            </div>
            <p className="text-3xl font-semibold">{totalContacts}</p>
            <p className="text-sm text-gray-500 mt-1">
              across {totalLists} {totalLists === 1 ? 'list' : 'lists'}
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <List size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Contact Lists</h2>
            </div>
            <p className="text-3xl font-semibold">{totalLists}</p>
            <Link to="/lists" className="text-sm text-primary mt-1 inline-block">
              View all lists
            </Link>
          </div>
          
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 p-2 rounded-full mr-3">
                <Sparkles size={20} className="text-blue-600" />
              </div>
              <h2 className="font-medium">Enriched Contacts</h2>
            </div>
            <p className="text-3xl font-semibold">{enrichedContacts}</p>
            <p className="text-sm text-gray-500 mt-1">
              {totalContacts > 0 ? Math.round((enrichedContacts / totalContacts) * 100) : 0}% enriched
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-warning/10 p-2 rounded-full mr-3">
                <AlertCircle size={20} className="text-warning" />
              </div>
              <h2 className="font-medium">Potential Duplicates</h2>
            </div>
            <p className="text-3xl font-semibold">{duplicateStats.totalGroups}</p>
            <p className="text-sm text-gray-500 mt-1">
              {duplicateStats.totalDuplicates} contacts affected
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center mb-4">
              <div className="bg-primary/10 p-2 rounded-full mr-3">
                <Mail size={20} className="text-primary" />
              </div>
              <h2 className="font-medium">Email Generation</h2>
            </div>
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <Globe size={16} className="text-green-600 mr-2" />
                <span className="text-gray-700">API Service Available</span>
              </div>
              <div className="flex items-center text-sm">
                <Server size={16} className="text-gray-400 mr-2" />
                <span className="text-gray-500">Local Service (Fallback)</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Duplicate Detection Panel */}
        {duplicateGroups.length > 0 && (
          <div className="mb-6">
            <DuplicateContactsPanel 
              duplicateGroups={duplicateGroups}
              isVisible={showDuplicates}
              onToggleVisibility={() => setShowDuplicates(!showDuplicates)}
            />
          </div>
        )}
        
        {/* Contact Enrichment Status */}
        {isEnrichingContacts && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent mr-3"></div>
              <div className="flex items-center">
                <Search size={16} className="text-blue-600 mr-2" />
                <span className="text-blue-800 font-medium">Enriching contacts with research and enhanced notes...</span>
              </div>
            </div>
            <p className="text-sm text-blue-600 mt-2 ml-8">
              Analyzing company information, recent news, and generating CEO-focused sales opportunities
            </p>
          </div>
        )}
        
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
                : 'Using local templates and processing'
              }
            </p>
          </div>
        )}
        
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg flex items-start">
            <AlertCircle className="text-error mr-3 mt-0.5 flex-shrink-0" size={18} />
            <div>
              <h3 className="font-medium text-error mb-1">Operation failed</h3>
              <p className="text-sm text-error/80">{error}</p>
            </div>
          </div>
        )}
        
        {/* Main Content */}
        {totalContacts === 0 ? (
          <div className="bg-white rounded-lg border shadow-sm p-8 text-center">
            <Users size={40} className="mx-auto mb-3 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No contacts found</h3>
            <p className="text-gray-500 mb-4">
              Create a contact list and import contacts to get started
            </p>
            <Link to="/lists">
              <Button leftIcon={<Plus size={16} />}>
                Create Your First List
              </Button>
            </Link>
          </div>
        ) : (
          <ContactsDataGrid 
            contacts={allContacts}
            onGenerateEmails={handleGenerateEmails}
            onEnrichContacts={handleEnrichContacts}
            isGeneratingEmails={isGeneratingEmails}
            isEnrichingContacts={isEnrichingContacts}
            onExportContacts={undefined}
          />
        )}
      </div>
    </AppLayout>
  );
};

export default AllContactsView;