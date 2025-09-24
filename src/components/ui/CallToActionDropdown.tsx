import React, { useRef, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useContactStore } from '../../store/contactStore';
import ManageCallToActionsModal from './ManageCallToActionsModal';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './dropdown-menu';

interface CallToActionDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const CallToActionDropdown: React.FC<CallToActionDropdownProps> = ({ value, onChange }) => {
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  const { callToActions } = useContactStore();

  const selectedCallToAction = callToActions.find((cta) => cta.id === value);

  const handleSelect = (ctaId: string) => {
    onChange(ctaId);
  };

  const handleAddNewCallToAction = () => {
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
            <span className={selectedCallToAction ? 'text-gray-900' : 'text-gray-500'}>
              {selectedCallToAction ? selectedCallToAction.name : 'Choose a Call To Action ...'}
            </span>
            <ChevronDown size={16} className="text-gray-400" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" style={{ width: triggerRef.current?.offsetWidth }}>
          {callToActions.map((cta) => (
            <DropdownMenuItem key={cta.id} onSelect={() => handleSelect(cta.id)}>
              {cta.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={handleAddNewCallToAction} className="text-primary flex items-center">
            <Plus size={16} className="mr-2" /> Add New Call To Action
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {isManageModalOpen && (
        <ManageCallToActionsModal isOpen={isManageModalOpen} onClose={() => setIsManageModalOpen(false)} />
      )}
    </>
  );
};

export default CallToActionDropdown;
