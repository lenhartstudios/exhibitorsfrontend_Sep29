import React, { useState } from 'react';
import { Copy, Edit2, CheckCircle } from 'lucide-react';
import Button from '../ui/Button';
import { Contact, GeneratedEmail } from '../../types';
import EmailEditor from './EmailEditor';

interface EmailCardProps {
  contact: Contact;
  emailData: GeneratedEmail;
}

const EmailCard: React.FC<EmailCardProps> = ({ contact, emailData }) => {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(emailData.emailContent);
    setIsCopied(true);
    
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };
  
  return (
    <>
      <div className="bg-white rounded-lg border shadow-sm overflow-hidden transition-all hover:shadow-md">
        <div className="p-4 border-b bg-gray-50">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">{contact.name}</h3>
            <div className="text-xs text-gray-500">
              {new Date(emailData.lastGeneratedAt).toLocaleDateString()}
            </div>
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {contact.email}
          </div>
        </div>
        
        <div className="p-4">
          <div className="h-32 overflow-hidden relative">
            <pre className="whitespace-pre-wrap font-sans text-sm">
              {emailData.emailContent.substring(0, 250)}
              {emailData.emailContent.length > 250 && '...'}
            </pre>
            
            <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent"></div>
          </div>
        </div>
        
        <div className="flex p-3 border-t bg-gray-50">
          <Button
            variant="outline"
            size="sm"
            leftIcon={isCopied ? <CheckCircle size={14} /> : <Copy size={14} />}
            className="mr-2 flex-1"
            onClick={handleCopy}
          >
            {isCopied ? 'Copied!' : 'Copy'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Edit2 size={14} />}
            className="flex-1"
            onClick={() => setIsEditorOpen(true)}
          >
            Edit
          </Button>
        </div>
      </div>
      
      {isEditorOpen && (
        <EmailEditor
          contact={contact}
          emailData={emailData}
          onClose={() => setIsEditorOpen(false)}
        />
      )}
    </>
  );
};

export default EmailCard;