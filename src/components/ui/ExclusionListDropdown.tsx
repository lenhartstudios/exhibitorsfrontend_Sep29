import React, { useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './dropdown-menu';

interface ExclusionListDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const EXCLUSION_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'Choose an Exclusion List ...' },
  { value: 'competitors', label: 'Competitors' },
  { value: 'existing-customers', label: 'Existing Customers' },
  { value: 'do-not-contact', label: 'Do Not Contact' },
];

const ExclusionListDropdown: React.FC<ExclusionListDropdownProps> = ({ value, onChange }) => {
  const selected = EXCLUSION_OPTIONS.find((o) => o.value === value);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white text-left flex items-center justify-between"
        >
          <span className={selected && selected.value ? 'text-gray-900' : 'text-gray-500'}>
            {selected ? selected.label : 'Choose an Exclusion List ...'}
          </span>
          <ChevronDown size={16} className="text-gray-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" style={{ width: triggerRef.current?.offsetWidth }}>
        {EXCLUSION_OPTIONS.map((opt) => (
          <DropdownMenuItem key={opt.value || 'none'} onSelect={() => onChange(opt.value)}>
            {opt.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ExclusionListDropdown;
