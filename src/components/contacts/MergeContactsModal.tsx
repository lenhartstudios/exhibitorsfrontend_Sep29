import React, { useState } from 'react';
import { X, Users, Check, Building, Mail, User, FileText, AlertCircle } from 'lucide-react';
import Button from '../ui/Button';
import { Contact } from '../../types';

interface MergeContactsModalProps {
  contacts: (Contact & { listId: string; listName: string })[];
  onMerge: (primaryContactId: string, duplicateContactIds: string[]) => void;
  onClose: () => void;
}

const MergeContactsModal: React.FC<MergeContactsModalProps> = ({
  contacts,
  onMerge,
  onClose
}) => {
  const [primaryContactId, setPrimaryContactId] = useState<string>(contacts[0]?.id || '');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const primaryContact = contacts.find(c => c.id === primaryContactId);
  const duplicateContacts = contacts.filter(c => c.id !== primaryContactId);
  
  const handleMerge = async () => {
    if (!primaryContact || duplicateContacts.length === 0) return;
    
    setIsProcessing(true);
    
    try {
      const duplicateIds = duplicateContacts.map(c => c.id);
      onMerge(primaryContactId, duplicateIds);
      onClose();
    } catch (error) {
      console.error('Failed to merge contacts:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Preview merged data
  const getMergedValue = (field: keyof Contact): string => {
    const primaryValue = primaryContact?.[field];
    const duplicateValues = duplicateContacts
      .map(c => c[field])
      .filter(value => value && value !== 'Blank' && value !== primaryValue);
    
    if (!primaryValue || primaryValue === 'Blank') {
      return duplicateValues[0] || 'Blank';
    }
    
    if (field === 'notes' || field === 'profile') {
      const additionalValues = duplicateValues.filter(v => v !== primaryValue);
      if (additionalValues.length > 0) {
        return `${primaryValue}\n\n[Merged]: ${additionalValues.join('\n\n[Additional]: ')}`;
      }
    }
    
    return primaryValue;
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 fade-in">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative slide-in">
        <div className="flex justify-between items-center border-b p-4">
          <div className="flex items-center">
            <Users size={20} className="text-primary mr-2" />
            <h2 className="text-lg font-medium">Merge Duplicate Contacts</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-auto p-4">
          <div className="mb-6">
            <div className="flex items-center mb-3">
              <AlertCircle size={16} className="text-warning mr-2" />
              <span className="text-sm text-gray-700">
                Select the primary contact to keep. Data from other contacts will be merged into it.
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Contact Selection */}
            <div>
              <h3 className="font-medium mb-4">Select Primary Contact</h3>
              <div className="space-y-3">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      primaryContactId === contact.id
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setPrimaryContactId(contact.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center mb-2">
                          <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                            primaryContactId === contact.id
                              ? 'border-primary bg-primary'
                              : 'border-gray-300'
                          }`}>
                            {primaryContactId === contact.id && (
                              <Check size={10} className="text-white" />
                            )}
                          </div>
                          <span className="font-medium text-gray-900">{contact.name}</span>
                        </div>
                        
                        <div className="ml-7 space-y-1 text-sm text-gray-600">
                          {contact.email && contact.email !== 'Blank' && (
                            <div className="flex items-center">
                              <Mail size={12} className="mr-2 flex-shrink-0" />
                              <span className="truncate">{contact.email}</span>
                            </div>
                          )}
                          {contact.company && contact.company !== 'Blank' && (
                            <div className="flex items-center">
                              <Building size={12} className="mr-2 flex-shrink-0" />
                              <span className="truncate">{contact.company}</span>
                            </div>
                          )}
                          {contact.role && contact.role !== 'Blank' && (
                            <div className="flex items-center">
                              <User size={12} className="mr-2 flex-shrink-0" />
                              <span className="truncate">{contact.role}</span>
                            </div>
                          )}
                          <div className="text-xs text-primary">
                            From: {contact.listName}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Merged Preview */}
            <div>
              <h3 className="font-medium mb-4">Merged Contact Preview</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <div className="text-sm text-gray-900">{getMergedValue('name')}</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <div className="text-sm text-gray-900">{getMergedValue('email')}</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                    <div className="text-sm text-gray-900">{getMergedValue('company')}</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                    <div className="text-sm text-gray-900">{getMergedValue('role')}</div>
                  </div>
                  
                  {(getMergedValue('profile') !== 'Blank') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Profile</label>
                      <div className="text-sm text-gray-900 max-h-20 overflow-y-auto">
                        <pre className="whitespace-pre-wrap font-sans">{getMergedValue('profile')}</pre>
                      </div>
                    </div>
                  )}
                  
                  {(getMergedValue('notes') !== 'Blank') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                      <div className="text-sm text-gray-900 max-h-20 overflow-y-auto">
                        <pre className="whitespace-pre-wrap font-sans">{getMergedValue('notes')}</pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-start">
                  <AlertCircle size={16} className="text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    <strong>What happens:</strong>
                    <ul className="mt-1 space-y-1 list-disc list-inside">
                      <li>The primary contact will be updated with merged data</li>
                      <li>Duplicate contacts will be removed from their lists</li>
                      <li>Any generated emails for duplicates will be deleted</li>
                      <li>This action cannot be undone</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t p-4 flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleMerge}
            isLoading={isProcessing}
            disabled={!primaryContact || duplicateContacts.length === 0}
          >
            Merge Contacts
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MergeContactsModal;