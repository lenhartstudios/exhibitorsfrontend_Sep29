import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useContactStore } from '../../store/contactStore';
import { Link } from 'react-router-dom';

interface GenerationProfileDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const GenerationProfileDropdown: React.FC<GenerationProfileDropdownProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { generationProfiles } = useContactStore();
  
  const selectedProfile = generationProfiles.find(p => p.id === value);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleSelect = (profileId: string) => {
    onChange(profileId);
    setIsOpen(false);
  };
  
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-left flex items-center justify-between"
      >
        <span className={selectedProfile ? 'text-gray-900' : 'text-gray-500'}>
          {selectedProfile ? selectedProfile.name : 'Choose a Generation Profile ...'}
        </span>
        <ChevronDown size={16} className="text-gray-400" />
      </button>
      
      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg">
          <div className="py-1 max-h-60 overflow-y-auto">
            {generationProfiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => handleSelect(profile.id)}
                className="w-full px-3 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
              >
                {profile.name}
              </button>
            ))}
            <div className="border-t border-gray-200 mt-1 pt-1">
              <Link
                to="/settings"
                className="w-full px-3 py-2 text-left text-primary hover:bg-primary/5 focus:bg-primary/5 focus:outline-none flex items-center"
                onClick={() => setIsOpen(false)}
              >
                <Plus size={16} className="mr-2" />
                Manage Profiles
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenerationProfileDropdown;