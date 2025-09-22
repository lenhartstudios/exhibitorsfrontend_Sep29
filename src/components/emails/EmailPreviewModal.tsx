import React, { useState } from 'react';
import { X, Mail, User, Building, CheckCircle, Settings } from 'lucide-react';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { Contact, GeneratedEmail } from '../../types';

interface EmailPreviewModalProps {
  isOpen: boolean;
  contact: Contact;
  emailData: GeneratedEmail | null;
  isGenerating: boolean;
  selectedContactsCount: number;
  onContinue: () => void;
  onCancel: () => void;
  onAdjustSettings: () => void;
}

const EmailPreviewModal: React.FC<EmailPreviewModalProps> = ({
  isOpen,
  contact,
  emailData,
  isGenerating,
  selectedContactsCount,
  onContinue,
  onCancel,
  onAdjustSettings
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 fade-in">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative slide-in">
        <div className="flex justify-between items-center border-b p-4">
          <div className="flex items-center">
            <Mail size={20} className="text-primary mr-2" />
            <h2 className="text-lg font-medium">Email Preview</h2>
          </div>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-auto p-6">
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Spinner size="lg" className="mb-4" />
              <h3 className="text-lg font-medium mb-2">Generating Preview Email</h3>
              <p className="text-gray-600 text-center">
                Creating a sample email for {contact.name} to preview your settings...
              </p>
            </div>
          ) : emailData ? (
            <div className="space-y-6">
              {/* Contact Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium mb-3 flex items-center">
                  <User size={16} className="mr-2" />
                  Preview Contact
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Name:</span>
                    <span className="ml-2 font-medium">{contact.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <span className="ml-2">{contact.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Company:</span>
                    <span className="ml-2">{contact.company || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Role:</span>
                    <span className="ml-2">{contact.role || 'Not provided'}</span>
                  </div>
                </div>
              </div>

              {/* Email Preview */}
              <div>
                <h3 className="font-medium mb-3 flex items-center">
                  <Mail size={16} className="mr-2" />
                  Generated Email Preview
                </h3>
                <div className="bg-white border rounded-lg p-6 shadow-sm">
                  <div className="mb-4 pb-4 border-b">
                    <div className="text-sm text-gray-500 mb-1">Subject:</div>
                    <div className="font-medium">{emailData.emailContent.data.subject || 'No subject generated'}</div>
                  </div>
                  <div className="prose max-w-none">
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                      {emailData.emailContent.data.body}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Generation Info */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <CheckCircle size={16} className="text-blue-600 mr-2" />
                  <span className="font-medium text-blue-900">Preview Generated Successfully</span>
                </div>
                <p className="text-sm text-blue-800">
                  This email was generated using your current settings. If you're satisfied with the result, 
                  click "Continue" to generate emails for all {selectedContactsCount} selected contacts.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <Mail size={48} className="mb-4 text-gray-400" />
              <p>No email data available</p>
            </div>
          )}
        </div>
        
        {/* Actions */}
        <div className="border-t p-4 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {selectedContactsCount > 1 && (
              <>
                Preview for 1 of {selectedContactsCount} selected contacts
              </>
            )}
          </div>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={onAdjustSettings}
              leftIcon={<Settings size={16} />}
              disabled={isGenerating}
            >
              Adjust Settings
            </Button>
            <Button
              variant="outline"
              onClick={onCancel}
              disabled={isGenerating}
            >
              Cancel
            </Button>
            <Button
              onClick={onContinue}
              disabled={isGenerating || !emailData}
              leftIcon={<CheckCircle size={16} />}
            >
              {selectedContactsCount > 1 
                ? `Continue & Generate ${selectedContactsCount - 1} More`
                : 'Complete'
              }
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailPreviewModal;