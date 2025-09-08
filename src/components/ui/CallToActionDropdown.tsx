import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useContactStore } from '../../store/contactStore';
import ManageCallToActionsModal from './ManageCallToActionsModal';

interface CallToActionDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const CallToActionDropdown: React.FC<CallToActionDropdownProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { callToActions } = useContactStore();
  
  const selectedCallToAction = callToActions.find(cta => cta.id === value);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleSelect = (ctaId: string) => {
    onChange(ctaId);
    setIsOpen(false);
  };
  
  const handleAddNewCallToAction = () => {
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
          <span className={selectedCallToAction ? 'text-gray-900' : 'text-gray-500'}>
            {selectedCallToAction ? selectedCallToAction.name : 'Choose a Call To Action ...'}
          </span>
          <ChevronDown size={16} className="text-gray-400" />
        </button>
        
        {isOpen && (
          <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg">
            <div className="py-1 max-h-60 overflow-y-auto">
              {callToActions.map((cta) => (
                <button
                  key={cta.id}
                  type="button"
                  onClick={() => handleSelect(cta.id)}
                  className="w-full px-3 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                >
                  {cta.name}
                </button>
              ))}
              <div className="border-t border-gray-200 mt-1 pt-1">
                <button
                  type="button"
                  onClick={handleAddNewCallToAction}
                  className="w-full px-3 py-2 text-left text-primary hover:bg-primary/5 focus:bg-primary/5 focus:outline-none flex items-center"
                >
                  <Plus size={16} className="mr-2" />
                  Add New Call To Action
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {isManageModalOpen && (
        <ManageCallToActionsModal
          isOpen={isManageModalOpen}
          onClose={() => setIsManageModalOpen(false)}
        />
      )}
    </>
  );
};

export default CallToActionDropdown;