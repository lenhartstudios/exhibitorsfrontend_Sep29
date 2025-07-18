import React from 'react';
import ContactCard from './ContactCard';
import { Contact } from '../../types';

interface ContactsCardViewProps {
  contacts: (Contact & { listId?: string; listName?: string })[];
  selectedContactIds: string[];
  onSelectContact: (contactId: string) => void;
  onSelectAll: () => void;
  showListInfo?: boolean;
}

const ContactsCardView: React.FC<ContactsCardViewProps> = ({
  contacts,
  selectedContactIds,
  onSelectContact,
  onSelectAll,
  showListInfo = false
}) => {
  if (contacts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <LayoutGrid size={24} className="text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No contacts found</h3>
        <p className="text-gray-500">Import contacts to get started with the card view.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with bulk actions */}
      <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
        <div className="flex items-center">
          <label className="inline-flex items-center">
            <input 
              type="checkbox" 
              className="rounded border-gray-300 text-primary focus:ring-primary"
              checked={selectedContactIds.length === contacts.length && contacts.length > 0}
              onChange={onSelectAll}
            />
            <span className="ml-2 text-sm font-medium">
              {selectedContactIds.length === 0 
                ? `Select all ${contacts.length} contacts`
                : `${selectedContactIds.length} of ${contacts.length} selected`
              }
            </span>
          </label>
        </div>
        
        <div className="text-sm text-gray-500">
          {contacts.length} contact{contacts.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {contacts.map((contact) => (
          <ContactCard
            key={contact.id}
            contact={contact}
            isSelected={selectedContactIds.includes(contact.id)}
            onSelect={onSelectContact}
            showListInfo={showListInfo}
          />
        ))}
      </div>
    </div>
  );
};

export default ContactsCardView;