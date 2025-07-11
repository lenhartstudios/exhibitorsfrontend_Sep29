import React from 'react';
import { Link } from 'react-router-dom';
import { FileSpreadsheet, Users, Mail, MoreVertical } from 'lucide-react';
import { ContactList } from '../../types';

interface ListCardProps {
  list: ContactList;
  onDelete: (id: string) => void;
}

const ListCard: React.FC<ListCardProps> = ({ list, onDelete }) => {
  const { id, name, tradeShowName, contacts } = list;
  const formattedDate = new Date(list.createdAt).toLocaleDateString();
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 transition-all hover:shadow-md">
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-gray-800">{name}</h3>
          <div className="relative">
            <button className="p-1 rounded-full hover:bg-gray-100">
              <MoreVertical size={18} className="text-gray-500" />
            </button>
          </div>
        </div>
        
        <div className="mb-4">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Trade Show</div>
          <p className="text-gray-800 text-sm font-medium">
            {tradeShowName || "No trade show specified"}
          </p>
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center">
            <Users size={16} className="mr-1" />
            <span>{contacts.length} contacts</span>
          </div>
          <div className="flex items-center">
            <FileSpreadsheet size={16} className="mr-1" />
            <span>Created {formattedDate}</span>
          </div>
        </div>
        
        <div className="flex space-x-3">
          <Link 
            to={`/contacts/${id}`} 
            className="flex-1 py-2 px-3 bg-primary text-white text-center rounded-md text-sm font-medium transition-colors hover:bg-primary/90"
          >
            View Contacts
          </Link>
          <Link 
            to={`/emails/${id}`} 
            className="py-2 px-3 bg-secondary text-secondary-foreground text-center rounded-md text-sm font-medium transition-colors hover:bg-secondary/80"
          >
            <Mail size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ListCard;