import React, { useRef, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useContactStore } from '../../store/contactStore';
import ManageGreetingsModal from './ManageGreetingsModal';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './dropdown-menu';

interface GreetingDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const GreetingDropdown: React.FC<GreetingDropdownProps> = ({ value, onChange }) => {
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  const { greetings } = useContactStore();

  const selectedGreeting = greetings.find((g) => g.id === value);

  const handleSelect = (greetingId: string) => {
    onChange(greetingId);
  };

  const handleAddNewGreeting = () => {
    setIsManageModalOpen(true);
  };

  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-left flex items-center justify-between"
          >
            <span className={selectedGreeting ? 'text-gray-900' : 'text-gray-500'}>
              {selectedGreeting ? selectedGreeting.name : 'Choose a Greeting ...'}
            </span>
            <ChevronDown size={16} className="text-gray-400" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" style={{ width: triggerRef.current?.offsetWidth }}>
          {greetings.map((greeting) => (
            <DropdownMenuItem key={greeting.id} onSelect={() => handleSelect(greeting.id)}>
              {greeting.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={handleAddNewGreeting} className="text-primary flex items-center">
            <Plus size={16} className="mr-2" /> Add New Greeting
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {isManageModalOpen && (
        <ManageGreetingsModal isOpen={isManageModalOpen} onClose={() => setIsManageModalOpen(false)} />
      )}
    </>
  );
};

export default GreetingDropdown;
