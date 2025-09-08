import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useContactStore } from '../../store/contactStore';
import ManageGreetingsModal from './ManageGreetingsModal';

interface GreetingDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const GreetingDropdown: React.FC<GreetingDropdownProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { greetings } = useContactStore();
  
  const selectedGreeting = greetings.find(g => g.id === value);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleSelect = (greetingId: string) => {
    onChange(greetingId);
    setIsOpen(false);
  };
  
  const handleAddNewGreeting = () => {
    setIsOpen(false);
    setIsManageModalOpen(true);
  };
  
  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-left flex items-center justify-between"
        >
          <span className={selectedGreeting ? 'text-gray-900' : 'text-gray-500'}>
            {selectedGreeting ? selectedGreeting.name : 'Choose a Greeting ...'}
          </span>
          <ChevronDown size={16} className="text-gray-400" />
        </button>
        
        {isOpen && (
          <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg">
            <div className="py-1 max-h-60 overflow-y-auto">
              {greetings.map((greeting) => (
                <button
                  key={greeting.id}
                  type="button"
                  onClick={() => handleSelect(greeting.id)}
                  className="w-full px-3 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                >
                  {greeting.name}
                </button>
              ))}
              <div className="border-t border-gray-200 mt-1 pt-1">
                <button
                  type="button"
                  onClick={handleAddNewGreeting}
                  className="w-full px-3 py-2 text-left text-primary hover:bg-primary/5 focus:bg-primary/5 focus:outline-none flex items-center"
                >
                  <Plus size={16} className="mr-2" />
                  Add New Greeting
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {isManageModalOpen && (
        <ManageGreetingsModal
          isOpen={isManageModalOpen}
          onClose={() => setIsManageModalOpen(false)}
        />
      )}
    </>
  );
};

export default GreetingDropdown;