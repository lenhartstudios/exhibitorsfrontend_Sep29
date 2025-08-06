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
  const [description, setDescription] = useState('');
  const [tradeshowName, setTradeshowName] = useState('');
  const createList = useContactStore((state) => state.createList);
  const navigate = useNavigate();
  
  if (!isOpen) return null;
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    const listId = createList(name, description, tradeshowName);
    setName('');
    setDescription('');
    setTradeshowName('');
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
          
          <div className="mb-4">
            <label htmlFor="tradeshowName" className="block text-sm font-medium text-gray-700 mb-1">
              Tradeshow Name
            </label>
            <input
              id="tradeshowName"
              type="text"
              value={tradeshowName}
              onChange={(e) => setTradeshowName(e.target.value)}
              placeholder="Dreamforce 2025"
              className="input w-full"
              required
            />
          </div>
          
          <div className="mb-6">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this list for?"
              rows={3}
              className="input w-full"
            />
          </div>
          
          <div className="flex justify-end space-x-3">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!name}>
              Create List
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateListModal;