import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileSpreadsheet, Users, Mail, MoreVertical, Download, Trash } from 'lucide-react';
import { ContactList } from '../../types';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';

interface ListCardProps {
  list: ContactList;
  onDelete: (id: string) => void;
}

const ListCard: React.FC<ListCardProps> = ({ list, onDelete }) => {
  const [showMenu, setShowMenu] = useState(false);
  const { id, name, description, contacts } = list;
  const formattedDate = new Date(list.createdAt).toLocaleDateString();

  const handleDeleteList = (id: string) => {
    if (window.confirm(`THIS IS IRREVERSIBLE. Are you sure you want to delete this list: ${name}?`)) {
      onDelete(id);
    }
    toast.success('List deleted successfully');
    setShowMenu(false);
  };

  const handleExportContacts = () => {
    if (contacts.length === 0) {
      toast.error('No contacts to export');
      return;
    }
    // Prepare data for export
    const exportData = contacts.map((contact) => ({
      Name: contact.name || '',
      'First Name': contact.firstName || '',
      'Last Name': contact.lastName || '',
      Email: contact.email || '',
      Company: contact.company || '',
      Role: contact.role || '',
      Profile: contact.profile !== 'Blank' ? contact.profile : '',
      Notes: contact.notes !== 'Blank' ? contact.notes : '',
      Research: contact.research !== 'Blank' ? contact.research : '',
      'Enhanced Notes': contact.enrichedNote !== 'Blank' ? contact.enrichedNote : '',
      // Add any additional fields from the contact
      ...Object.keys(contact).reduce(
        (acc, key) => {
          if (
            ![
              'id',
              'name',
              'firstName',
              'lastName',
              'email',
              'company',
              'role',
              'profile',
              'notes',
              'research',
              'enrichedNote',
              'contactHistory',
              'originalRecords',
              'mergedFrom',
            ].includes(key)
          ) {
            acc[key] = contact[key] || '';
          }
          return acc;
        },
        {} as Record<string, any>,
      ),
    }));

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // Auto-size columns
    const columnWidths = Object.keys(exportData[0]).map((key) => {
      const maxLength = Math.max(key.length, ...exportData.map((row) => String(row[key]).length));
      return { wch: Math.min(maxLength + 2, 50) }; // Cap at 50 characters
    });
    worksheet['!cols'] = columnWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts');

    // Generate filename with list name and date
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `${name.replace(/[^a-zA-Z0-9]/g, '_')}_contacts_${timestamp}.xlsx`;

    // Download the file
    XLSX.writeFile(workbook, filename);

    toast.success(`Exported ${contacts.length} contacts to ${filename}`);
    setShowMenu(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 transition-all hover:shadow-md max-w-sm m-4">
      <div className="p-5 flex flex-col justify-between h-full">
        <div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg text-gray-800">{name}</h3>
            <div className="relative" onBlur={() => setTimeout(() => setShowMenu(false), 150)}>
              <button className="p-1 rounded-full hover:bg-gray-100" onClick={() => setShowMenu(!showMenu)}>
                <MoreVertical size={18} className="text-gray-500" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
                  <button
                    onClick={handleExportContacts}
                    className="w-full px-4 py-2 text-left text-sm text-
                  ay-700 hover:bg-gray-100 flex items-center"
                  >
                    <Download size={14} className="mr-2" />
                    Export
                  </button>
                  <button
                    onClick={() => handleDeleteList(id)}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    <Trash size={14} className="mr-2" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mb-4">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Description</div>
            <p className="text-gray-800 text-sm font-medium">{description || 'No description provided'}</p>
          </div>
        </div>

        <div>
          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
            <div className="flex items-center">
              <Users size={16} className="mr-1" />
              <span>
                {contacts.length} {contacts.length !== 1 ? 'contacts' : 'contact'}
              </span>
            </div>
            <div className="flex items-center">
              <FileSpreadsheet size={16} className="mr-1" />
              <span>Created {formattedDate}</span>
            </div>
          </div>

          <div className="flex flex-col space-y-3">
            <Link
              to={`/contacts/${id}`}
              className="flex-1 py-2 px-3 bg-primary text-white text-center rounded-md text-sm font-medium transition-colors hover:bg-primary/90"
            >
              {contacts.length === 0 ? 'Upload Contacts' : 'View Contacts'}
            </Link>
            <Link
              to={`/emails/${id}`}
              className="py-2 px-3 bg-secondary text-secondary-foreground text-center rounded-md text-sm font-medium transition-colors hover:bg-secondary/80 flex items-center justify-center"
            >
              <Mail size={16} />
              <span className="ml-2">View Generated Emails</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListCard;
