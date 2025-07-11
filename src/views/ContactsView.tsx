import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Mail, AlertCircle, Globe, Server, Search, Sparkles, FileSpreadsheet, Download } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import ImportContacts from '../components/contacts/ImportContacts';
import ContactsDataGrid from '../components/contacts/ContactsDataGrid';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';

const ContactsView: React.FC = () => {
  const { listId } = useParams<{ listId: string }>();
  const navigate = useNavigate();
  const [isGeneratingEmails, setIsGeneratingEmails] = useState(false);
  const [isEnrichingContacts, setIsEnrichingContacts] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationSource, setGenerationSource] = useState<'api' | 'local' | null>(null);
  
  const { getList, generateEmails, enrichContactsInList } = useContactStore();
  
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
    setGenerationSource('api'); // Assuming API generation for now
    
    try {
      await generateEmails(list.id, contactIds, list.tradeShowName);
      toast.success(`${contactIds.length} emails generated using API service`);
      navigate(`/emails/${list.id}`);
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
      // Use LLM-powered enrichment with rate limiting
      await enrichContactsInList(list.id, contactIds, { enableRealLLM: true, fallbackToMock: false });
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
  
  const handleExportContacts = () => {
    if (list.contacts.length === 0) {
      toast.error('No contacts to export');
      return;
    }
    
    // Prepare data for export
    const exportData = list.contacts.map(contact => ({
      'Name': contact.name || '',
      'First Name': contact.firstName || '',
      'Last Name': contact.lastName || '',
      'Email': contact.email || '',
      'Company': contact.company || '',
      'Role': contact.role || '',
      'Profile': contact.profile !== 'Blank' ? contact.profile : '',
      'Notes': contact.notes !== 'Blank' ? contact.notes : '',
      'Research': contact.research !== 'Blank' ? contact.research : '',
      'Enhanced Notes': contact.enrichedNote !== 'Blank' ? contact.enrichedNote : '',
      // Add any additional fields from the contact
      ...Object.keys(contact).reduce((acc, key) => {
        if (!['id', 'name', 'firstName', 'lastName', 'email', 'company', 'role', 'profile', 'notes', 'research', 'enrichedNote', 'contactHistory', 'originalRecords', 'mergedFrom'].includes(key)) {
          acc[key] = contact[key] || '';
        }
        return acc;
      }, {} as Record<string, any>)
    }));
    
    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    
    // Auto-size columns
    const columnWidths = Object.keys(exportData[0]).map(key => {
      const maxLength = Math.max(
        key.length,
        ...exportData.map(row => String(row[key]).length)
      );
      return { wch: Math.min(maxLength + 2, 50) }; // Cap at 50 characters
    });
    worksheet['!cols'] = columnWidths;
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts');
    
    // Generate filename with list name and date
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `${list.name.replace(/[^a-zA-Z0-9]/g, '_')}_contacts_${timestamp}.xlsx`;
    
    // Download the file
    XLSX.writeFile(workbook, filename);
    
    toast.success(`Exported ${list.contacts.length} contacts to ${filename}`);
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
        
        {list.tradeShowName && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center">
              <div className="bg-blue-100 p-2 rounded-full mr-3">
                <FileSpreadsheet size={16} className="text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-blue-900">Trade Show</h3>
                <p className="text-blue-800">{list.tradeShowName}</p>
              </div>
            </div>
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
                  onEnrichContacts={handleEnrichContacts}
                  isGeneratingEmails={isGeneratingEmails}
                  isEnrichingContacts={isEnrichingContacts}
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
                  <Button 
                    variant="outline"
                    size="sm"
                    leftIcon={<Download size={16} />}
                    onClick={handleExportContacts}
                    className="w-full mt-3"
                  >
                    Export Contacts
                  </Button>
                </div>
                
                {/* Contact Enrichment Info */}
                <div className="bg-white rounded-lg border shadow-sm p-6 mb-4">
                  <div className="flex items-center mb-4">
                    <Sparkles size={20} className="text-primary mr-2" />
                    <h2 className="font-medium">Contact Enrichment</h2>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center text-sm">
                      <Search size={16} className="text-blue-600 mr-2" />
                      <span className="text-gray-700">Research & Analysis</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Sparkles size={16} className="text-purple-600 mr-2" />
                      <span className="text-gray-700">Enhanced Notes</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    Enrich contacts with company research and CEO-focused sales opportunities
                  </p>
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
                    Emails use enriched notes when available for better personalization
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