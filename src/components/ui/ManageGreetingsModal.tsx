import React, { useState } from 'react';
import { X, Trash2, Edit2 } from 'lucide-react';
import Button from './Button';
import { useContactStore } from '../../store/contactStore';
import toast from 'react-hot-toast';

interface ManageGreetingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ManageGreetingsModal: React.FC<ManageGreetingsModalProps> = ({ isOpen, onClose }) => {
  const [selectedGreetingId, setSelectedGreetingId] = useState<string>('');
  const [greetingName, setGreetingName] = useState('');
  const [greetingContent, setGreetingContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  const { greetings, addGreeting, updateGreeting, deleteGreeting } = useContactStore();
  
  if (!isOpen) return null;
  
  const selectedGreeting = greetings.find(g => g.id === selectedGreetingId);
  
  const handleSelectGreeting = (greetingId: string) => {
    const greeting = greetings.find(g => g.id === greetingId);
    if (greeting) {
      setSelectedGreetingId(greetingId);
      setGreetingName(greeting.name);
      setGreetingContent(greeting.content);
      setIsEditing(true);
    }
  };
  
  const handleNewGreeting = () => {
    setSelectedGreetingId('');
    setGreetingName('');
    setGreetingContent('');
    setIsEditing(true);
  };
  
  const handleSave = () => {
    if (!greetingName.trim() || !greetingContent.trim()) {
      toast.error('Please fill in both greeting name and content');
      return;
    }
    
    if (selectedGreetingId) {
      updateGreeting(selectedGreetingId, greetingName, greetingContent);
      toast.success('Greeting updated successfully');
    } else {
      addGreeting(greetingName, greetingContent);
      toast.success('Greeting added successfully');
    }
    
    setIsEditing(false);
    setSelectedGreetingId('');
    setGreetingName('');
    setGreetingContent('');
  };
  
  const handleCancel = () => {
    setIsEditing(false);
    setSelectedGreetingId('');
    setGreetingName('');
    setGreetingContent('');
  };
  
  const handleDelete = (greetingId: string) => {
    if (window.confirm('Are you sure you want to delete this greeting?')) {
      deleteGreeting(greetingId);
      toast.success('Greeting deleted successfully');
      if (selectedGreetingId === greetingId) {
        handleCancel();
      }
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 fade-in">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative slide-in">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-lg font-medium">Manage Greetings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-hidden flex">
          {/* Greeting List */}
          <div className="w-1/3 border-r bg-gray-50">
            <div className="p-4 border-b">
              <Button
                onClick={handleNewGreeting}
                className="w-full"
                size="sm"
              >
                New Greeting
              </Button>
            </div>
            <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
              {greetings.map((greeting) => (
                <div
                  key={greeting.id}
                  className={`p-3 border-b cursor-pointer hover:bg-gray-100 ${
                    selectedGreetingId === greeting.id ? 'bg-primary/10 border-primary' : ''
                  }`}
                  onClick={() => handleSelectGreeting(greeting.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{greeting.name}</span>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectGreeting(greeting.id);
                        }}
                        className="p-1 rounded hover:bg-gray-200"
                        title="Edit"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(greeting.id);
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
          
          {/* Greeting Editor */}
          <div className="flex-1 p-4">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="greetingName" className="block text-sm font-medium text-gray-700 mb-1">
                    Greeting Name
                  </label>
                  <input
                    id="greetingName"
                    type="text"
                    value={greetingName}
                    onChange={(e) => setGreetingName(e.target.value)}
                    placeholder="e.g., Test Greeting"
                    className="input w-full"
                  />
                </div>
                
                <div>
                  <label htmlFor="greetingContent" className="block text-sm font-medium text-gray-700 mb-1">
                    Greeting Content
                  </label>
                  <textarea
                    id="greetingContent"
                    value={greetingContent}
                    onChange={(e) => setGreetingContent(e.target.value)}
                    placeholder="Enter your greeting content here..."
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
                    Save Greeting
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <p className="mb-4">Select a greeting to edit or create a new one</p>
                  <Button onClick={handleNewGreeting}>
                    Create New Greeting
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

export default ManageGreetingsModal;