import React from 'react';
import { Grid, LayoutGrid } from 'lucide-react';
import { clsx } from 'clsx';

interface ContactsViewToggleProps {
  view: 'table' | 'cards';
  onViewChange: (view: 'table' | 'cards') => void;
}

const ContactsViewToggle: React.FC<ContactsViewToggleProps> = ({ view, onViewChange }) => {
  return (
    <div className="flex items-center bg-gray-100 rounded-lg p-1">
      <button
        onClick={() => onViewChange('table')}
        className={clsx(
          'flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors',
          view === 'table'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        )}
      >
        <Grid size={16} className="mr-2" />
        Table
      </button>
      <button
        onClick={() => onViewChange('cards')}
        className={clsx(
          'flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors',
          view === 'cards'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        )}
      >
        <LayoutGrid size={16} className="mr-2" />
        Cards
      </button>
    </div>
  );
};

export default ContactsViewToggle;