import React, { useState } from 'react';
import { X, Trash2, Edit2 } from 'lucide-react';
import Button from './Button';
import { useContactStore } from '../../store/contactStore';
import toast from 'react-hot-toast';

interface ManageCallToActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ManageCallToActionsModal: React.FC<ManageCallToActionsModalProps> = ({ isOpen, onClose }) => {
  const [selectedCtaId, setSelectedCtaId] = useState<string>('');
  const [ctaName, setCtaName] = useState('');
  const [ctaContent, setCtaContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  const { callToActions, addCallToAction, updateCallToAction, deleteCallToAction } = useContactStore();
  
  if (!isOpen) return null;
  
  const selectedCta = callToActions.find(cta => cta.id === selectedCtaId);
  
  const handleSelectCta = (ctaId: string) => {
    const cta = callToActions.find(cta => cta.id === ctaId);
    if (cta) {
      setSelectedCtaId(ctaId);
      setCtaName(cta.name);
      setCtaContent(cta.content);
      setIsEditing(true);
    }
  };
  
  const handleNewCta = () => {
    setSelectedCtaId('');
    setCtaName('');
    setCtaContent('');
    setIsEditing(true);
  };
  
  const handleSave = () => {
    if (!ctaName.trim() || !ctaContent.trim()) {
      toast.error('Please fill in both call to action name and content');
      return;
    }
    
    if (selectedCtaId) {
      updateCallToAction(selectedCtaId, ctaName, ctaContent);
      toast.success('Call to action updated successfully');
    } else {
      addCallToAction(ctaName, ctaContent);
      toast.success('Call to action added successfully');
    }
    
    setIsEditing(false);
    setSelectedCtaId('');
    setCtaName('');
    setCtaContent('');
  };
  
  const handleCancel = () => {
    setIsEditing(false);
    setSelectedCtaId('');
    setCtaName('');
    setCtaContent('');
  };
  
  const handleDelete = (ctaId: string) => {
    if (window.confirm('Are you sure you want to delete this call to action?')) {
      deleteCallToAction(ctaId);
      toast.success('Call to action deleted successfully');
      if (selectedCtaId === ctaId) {
        handleCancel();
      }
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 fade-in">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative slide-in">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-lg font-medium">Manage Call To Actions</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-hidden flex">
          {/* CTA List */}
          <div className="w-1/3 border-r bg-gray-50">
            <div className="p-4 border-b">
              <Button
                onClick={handleNewCta}
                className="w-full"
                size="sm"
              >
                New Call To Action
              </Button>
            </div>
            <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
              {callToActions.map((cta) => (
                <div
                  key={cta.id}
                  className={`p-3 border-b cursor-pointer hover:bg-gray-100 ${
                    selectedCtaId === cta.id ? 'bg-primary/10 border-primary' : ''
                  }`}
                  onClick={() => handleSelectCta(cta.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{cta.name}</span>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCta(cta.id);
                        }}
                        className="p-1 rounded hover:bg-gray-200"
                        title="Edit"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(cta.id);
                        }}
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* CTA Editor */}
          <div className="flex-1 p-4">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="ctaName" className="block text-sm font-medium text-gray-700 mb-1">
                    Call To Action Name
                  </label>
                  <input
                    id="ctaName"
                    type="text"
                    value={ctaName}
                    onChange={(e) => setCtaName(e.target.value)}
                    placeholder="e.g., Schedule a Meeting"
                    className="input w-full"
                  />
                </div>
                
                <div>
                  <label htmlFor="ctaContent" className="block text-sm font-medium text-gray-700 mb-1">
                    Call To Action Content
                  </label>
                  <textarea
                    id="ctaContent"
                    value={ctaContent}
                    onChange={(e) => setCtaContent(e.target.value)}
                    placeholder="Enter your call to action content here..."
                    rows={8}
                    className="input w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    You can use [Name] as a placeholder for the contact's name
                  </p>
                </div>
                
                <div className="flex justify-end space-x-3">
                  <Button variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>
                    Save Call To Action
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <p className="mb-4">Select a call to action to edit or create a new one</p>
                  <Button onClick={handleNewCta}>
                    Create New Call To Action
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageCallToActionsModal;