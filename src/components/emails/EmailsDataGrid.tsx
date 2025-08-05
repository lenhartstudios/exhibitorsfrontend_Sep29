import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, CheckCircle, Globe, ExternalLink, Edit2 } from 'lucide-react';
import Button from '../ui/Button';
import EmailEditor from './EmailEditor';
import { Contact, GeneratedEmail } from '../../types';

interface EmailsDataGridProps {
  emailsData: Array<{
    contactId: string;
    emailData: GeneratedEmail;
    contact: Contact | null;
    listInfo: { id: string; name: string } | null;
  }>;
  sortField: 'name' | 'company' | 'listName' | 'lastGeneratedAt';
  sortDirection: 'asc' | 'desc';
  onSort: (field: 'name' | 'company' | 'listName' | 'lastGeneratedAt') => void;
}

const EmailsDataGrid: React.FC<EmailsDataGridProps> = ({
  emailsData,
  sortField,
  sortDirection,
  onSort
}) => {
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [copiedEmailId, setCopiedEmailId] = useState<string | null>(null);
  
  const handleCopy = (emailContent: string, contactId: string) => {
    navigator.clipboard.writeText(emailContent);
    setCopiedEmailId(contactId);
    
    setTimeout(() => {
      setCopiedEmailId(null);
    }, 2000);
  };
  
  const selectedEmailData = selectedEmailId ? emailsData.find(item => item.contactId === selectedEmailId) : null;
  
  return (
    <>
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="p-4 border-b">
          <h2 className="font-medium">Generated Emails Count: {emailsData.length}</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                  onClick={() => onSort('name')}
                >
                  Contact
                  {sortField === 'name' && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
                <th 
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                  onClick={() => onSort('company')}
                >
                  Company
                  {sortField === 'company' && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
                <th 
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                  onClick={() => onSort('listName')}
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
                  onClick={() => onSort('lastGeneratedAt')}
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
              {emailsData.map(({ contactId, emailData, contact, listInfo }) => (
                // @TODO remove after testing
                console.log('contactId:', contactId),
                console.log('emailData:', emailData),
                console.log('contact:', contact),
                console.log('listInfo:', listInfo),
                <tr key={contactId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <div className="font-medium text-gray-900">{emailData.parameters.prospectName}</div>
                      <div className="text-sm text-gray-500">{emailData.parameters.prospectEmail}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {emailData.parameters.prospectCompany === '' ? (
                      <span className="text-gray-400 italic">No company provided</span>
                    ) : (
                      emailData.parameters.prospectCompany
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {listInfo && (
                      <Link 
                        to={`/emails/${listInfo.id}`}
                        className="text-primary hover:text-primary/80 flex items-center"
                      >
                        {listInfo.name} - click to see all emails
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
      
      {/* Email Editor Modal */}
      {selectedEmailData && selectedEmailData.contact && (
        <EmailEditor
          contact={selectedEmailData.contact}
          emailData={selectedEmailData.emailData}
          onClose={() => setSelectedEmailId(null)}
        />
      )}
    </>
  );
};

export default EmailsDataGrid;