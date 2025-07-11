import React, { useState } from 'react';
import { X } from 'lucide-react';
import Button from '../ui/Button';
import { useContactStore } from '../../store/contactStore';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface CreateListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (listId: string) => void;
}

const CreateListModal: React.FC<CreateListModalProps> = ({ 
  isOpen, 
  onClose,
  onSuccess
}) => {
  const [name, setName] = useState('');
  const [tradeShowName, setTradeShowName] = useState('');
  const createList = useContactStore((state) => state.createList);
  const navigate = useNavigate();
  
  if (!isOpen) return null;
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !tradeShowName) return;
    
    const listId = createList(name, tradeShowName);
    setName('');
    setTradeShowName('');
    onClose();
    
    // @TODO event handler for successful list creation
    if (onSuccess) { 
      onSuccess(listId);
    }
    toast.success('List created successfully');
    
    // navigate to newly created list
    navigate(`/contacts/${listId}`);
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 fade-in">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative slide-in">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-lg font-medium">Create New Contact List</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4">
          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              List Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Conference Leads 2025"
              className="input w-full"
              required
            />
          </div>
          
          <div className="mb-6">
            <label htmlFor="tradeShowName" className="block text-sm font-medium text-gray-700 mb-1">
              Trade Show Name <span className="text-red-500">*</span>
            </label>
            <input
              id="tradeShowName"
              type="text"
              value={tradeShowName}
              onChange={(e) => setTradeShowName(e.target.value)}
              placeholder="e.g., CES 2025, SXSW, Tech Summit 2025"
              className="input w-full"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be used to personalize generated emails
            </p>
          </div>
          
          <div className="flex justify-end space-x-3">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!name || !tradeShowName}>
              Create List
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateListModal;