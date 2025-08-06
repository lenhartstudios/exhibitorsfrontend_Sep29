import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Edit2, CheckCircle, Globe, ExternalLink, Building, User, Calendar } from 'lucide-react';
import Button from '../ui/Button';
import EmailEditor from './EmailEditor';
import { Contact, GeneratedEmail } from '../../types';

interface EmailsCardViewProps {
  emailsData: Array<{
    contactId: string;
    emailData: GeneratedEmail;
    contact: Contact | null;
    listInfo: { id: string; name: string } | null;
  }>;
}

const EmailsCardView: React.FC<EmailsCardViewProps> = ({ emailsData }) => {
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {emailsData.map(({ contactId, emailData, contact, listInfo }) => (
          <div key={contactId} className="bg-white rounded-lg border shadow-sm overflow-hidden transition-all hover:shadow-md">
            {/* Header */}
            <div className="p-4 border-b bg-gray-50">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{emailData.parameters.prospectName}</h3>
                  <p className="text-sm text-gray-500 truncate">{emailData.parameters.prospectEmail}</p>
                </div>
                <div className="flex items-center ml-2">
                  <div className="flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    <Globe size={12} className="mr-1" />
                    API
                  </div>
                </div>
              </div>
              
              {/* Contact Details */}
              <div className="space-y-1">
                {emailData.parameters?.prospectCompany && emailData.parameters.prospectCompany !== '' && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Building size={12} className="mr-2 flex-shrink-0" />
                    <span className="truncate">{emailData.parameters.prospectCompany}</span>
                  </div>
                )}
                {emailData.parameters?.prospectRole && emailData.parameters.prospectRole !== '' && (
                  <div className="flex items-center text-sm text-gray-600">
                    <User size={12} className="mr-2 flex-shrink-0" />
                    <span className="truncate">{emailData.parameters.prospectRole}</span>
                  </div>
                )}
                {listInfo && (
                  <div className="flex items-center text-sm">
                    <Link 
                      to={`/emails/${listInfo.id}`}
                      className="text-primary hover:text-primary/80 flex items-center truncate"
                    >
                      <span className="truncate">{listInfo.name}</span>
                      <ExternalLink size={10} className="ml-1 flex-shrink-0" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
            
            {/* Email Preview */}
            <div className="p-4">
              <div className="h-32 overflow-hidden relative">
                <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
                  {emailData.emailContent.data.body.substring(0, 250)}
                  {emailData.emailContent.data.body.length > 250 && '...'}
                </pre>
                <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent"></div>
              </div>
            </div>
            
            {/* Footer */}
            <div className="p-4 border-t bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center text-xs text-gray-500">
                  <Calendar size={12} className="mr-1" />
                  {new Date(emailData.lastGeneratedAt).toLocaleDateString()}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(emailData.lastGeneratedAt).toLocaleTimeString()}
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={copiedEmailId === contactId ? <CheckCircle size={14} /> : <Copy size={14} />}
                  className="flex-1"
                  onClick={() => handleCopy(emailData.emailContent.data.body, contactId)}
                >
                  {copiedEmailId === contactId ? 'Copied!' : 'Copy'}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Edit2 size={14} />}
                  className="flex-1"
                  onClick={() => setSelectedEmailId(contactId)}
                >
                  Edit
                </Button>
              </div>
            </div>
          </div>
        ))}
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

export default EmailsCardView;