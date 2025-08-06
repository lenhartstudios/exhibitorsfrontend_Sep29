import React, { useState } from 'react';
import { Copy, Edit2, CheckCircle, Globe, Server } from 'lucide-react';
import Button from '../ui/Button';
import { Contact, EmailGenerationParams, GeneratedEmail } from '../../types';
import EmailEditor from './EmailEditor';

interface EmailCardProps {
  contact: Contact;
  emailData: GeneratedEmail;
  parameters: EmailGenerationParams;
}

const EmailCard: React.FC<EmailCardProps> = ({ contact, emailData, parameters }) => {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(emailData.emailContent.data.body);
    setIsCopied(true);
    
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };
  
  // Determine generation source (for now, assume API since we're using external service)
  const generationSource = 'api'; // This could be determined from emailData.parameters or other metadata
  
  return (
    <>
      <div className="bg-white rounded-lg border shadow-sm overflow-hidden transition-all hover:shadow-md">
        <div className="p-4 border-b bg-gray-50">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">{parameters.prospectName}</h3>
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                {generationSource === 'api' ? (
                  <div className="flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    <Globe size={12} className="mr-1" />
                    API
                  </div>
                ) : (
                  <div className="flex items-center text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                    <Server size={12} className="mr-1" />
                    Local
                  </div>
                )}
              </div>
              <div className="text-xs text-gray-500">
                {new Date(emailData.lastGeneratedAt).toLocaleDateString()}
              </div>
            </div>
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {parameters.prospectEmail}
          </div>
        </div>
        
        <div className="p-4">
          <div className="h-32 overflow-hidden relative">
            <pre className="whitespace-pre-wrap font-sans text-sm">
              {emailData.emailContent.data.body.substring(0, 250)}
              {emailData.emailContent.data.body.length > 250 && '...'}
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