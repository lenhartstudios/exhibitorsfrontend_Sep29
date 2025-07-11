import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Download } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import EmailsViewToggle from '../components/emails/EmailsViewToggle';
import EmailsDataGrid from '../components/emails/EmailsDataGrid';
import EmailCard from '../components/emails/EmailCard';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';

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
  
  const handleExportEmails = () => {
    if (contactsWithEmails.length === 0) {
      toast.error('No emails to export');
      return;
    }
    
    // Prepare data for export
    const exportData = contactsWithEmails.map(contact => {
      const emailData = emails[contact.id];
      return {
        'Contact Name': contact.name,
        'Email Address': contact.email,
        'Company': contact.company,
        'Role': contact.role,
        'Generated Email Subject': extractEmailSubject(emailData.emailContent),
        'Generated Email Body': emailData.emailContent,
        'Generation Date': new Date(emailData.lastGeneratedAt).toLocaleDateString(),
        'Generation Time': new Date(emailData.lastGeneratedAt).toLocaleTimeString(),
        'Tone': emailData.parameters.tone || 'Standard',
        'User Call to Action': emailData.parameters.userCallToAction || '',
        'User Calendar Link': emailData.parameters.userCalendarLink || '',
        'Contact Profile': contact.profile !== 'Blank' ? contact.profile : '',
        'Contact Notes': contact.notes !== 'Blank' ? contact.notes : '',
        'Enhanced Notes': contact.enrichedNote !== 'Blank' ? contact.enrichedNote : '',
        'Research': contact.research !== 'Blank' ? contact.research : ''
      };
    });
    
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
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Generated Emails');
    
    // Generate filename with list name and date
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `${list.name.replace(/[^a-zA-Z0-9]/g, '_')}_emails_${timestamp}.xlsx`;
    
    // Download the file
    XLSX.writeFile(workbook, filename);
    
    toast.success(`Exported ${contactsWithEmails.length} emails to ${filename}`);
  };
  
  // Helper function to extract subject from email content
  const extractEmailSubject = (emailContent: string): string => {
    const lines = emailContent.split('\n');
    const subjectLine = lines.find(line => line.toLowerCase().startsWith('subject:'));
    if (subjectLine) {
      return subjectLine.replace(/^subject:\s*/i, '').trim();
    }
    // If no subject line found, create one from the first line
    const firstLine = lines.find(line => line.trim().length > 0);
    return firstLine ? firstLine.substring(0, 50) + '...' : 'Generated Email';
  };
  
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
          <Link to={`/contacts/${list.id}`} className="text-gray-500 hover:text-gray-700 mr-2">
            <ArrowLeft size={18} />
          </Link>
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
                {contactsWithEmails.length} emails generated
              </p>
              
              <div className="flex items-center space-x-4">
                <EmailsViewToggle view={view} onViewChange={setView} />
                <Button 
                  variant="outline"
                  leftIcon={<Download size={16} />}
                  onClick={handleExportEmails}
                >
                  Export Emails
                </Button>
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