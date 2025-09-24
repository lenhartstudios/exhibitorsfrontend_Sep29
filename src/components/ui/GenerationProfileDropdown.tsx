import React, { useRef } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useContactStore } from '../../store/contactStore';
import { Link } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './dropdown-menu';

interface GenerationProfileDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const GenerationProfileDropdown: React.FC<GenerationProfileDropdownProps> = ({ value, onChange }) => {
  const { generationProfiles } = useContactStore();

  const selectedProfile = generationProfiles.find((p) => p.id === value);

  const handleSelect = (profileId: string) => {
    onChange(profileId);
  };

  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-left flex items-center justify-between"
        >
          <span className={selectedProfile ? 'text-gray-900' : 'text-gray-500'}>
            {selectedProfile ? selectedProfile.name : 'Choose a Generation Profile ...'}
          </span>
          <ChevronDown size={16} className="text-gray-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" style={{ width: triggerRef.current?.offsetWidth }}>
        {generationProfiles.map((profile) => (
          <DropdownMenuItem key={profile.id} onSelect={() => handleSelect(profile.id)}>
            {profile.name}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <Link to="/settings">
          <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-primary flex items-center">
            <Plus size={16} className="mr-2" /> Manage Profiles
          </DropdownMenuItem>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default GenerationProfileDropdown;
