import React, { useState } from 'react';
import { 
  Mail, 
  Building, 
  User, 
  FileText, 
  Search, 
  Sparkles, 
  MoreHorizontal,
  CheckCircle,
  Circle,
  ExternalLink,
  Users,
  ChevronDown,
  ChevronUp,
  Globe,
  Phone,
  MapPin
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Contact } from '../../types';

interface ContactCardProps {
  contact: Contact & { listId?: string; listName?: string };
  isSelected: boolean;
  onSelect: (contactId: string) => void;
  showListInfo?: boolean;
}

const ContactCard: React.FC<ContactCardProps> = ({ 
  contact, 
  isSelected, 
  onSelect,
  showListInfo = false 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Check if contact has been enriched
  const isEnriched = contact.research || contact.enrichedNote;
  
  // Check if contact is merged
  const isMerged = contact.originalRecords && Array.isArray(contact.originalRecords) && contact.originalRecords.length > 1;
  
  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  
  // Render field value with proper handling
  const renderFieldValue = (value: any, fallback: string = 'Not provided') => {
    if (!value || value === 'Blank' || value === '') {
      return <span className="text-gray-400 italic">{fallback}</span>;
    }
    return <span className="text-gray-900">{value}</span>;
  };
  
  // Get additional fields (excluding core fields)
  const coreFields = ['id', 'name', 'firstName', 'lastName', 'email', 'company', 'role', 'profile', 'notes', 'research', 'enrichedNote', 'listId', 'listName', 'originalRecords', 'mergedFrom'];
  const additionalFields = Object.entries(contact).filter(([key, value]) => 
    !coreFields.includes(key) && value && value !== 'Blank' && value !== ''
  );
  
  const toggleSectionExpansion = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };
  
  const openModal = (title: string, content: string, icon: React.ReactNode) => {
    setModalContent({ title, content, icon });
  };
  
  const closeModal = () => {
    setModalContent(null);
  };
  
  const formatContactHistory = (history: any[]): string => {
    if (!history || history.length === 0) {
      return 'No contact history available.';
    }
    
    let formatted = 'CONTACT HISTORY ACROSS LISTS:\n\n';
    
    history.forEach((entry, index) => {
      formatted += `${index + 1}. List: "${entry.listName}"\n`;
      formatted += `   Added: ${new Date(entry.dateAdded).toLocaleDateString()}\n`;
      
      if (entry.emailsGenerated && entry.emailsGenerated.length > 0) {
        formatted += `   Emails Generated: ${entry.emailsGenerated.length}\n`;
        entry.emailsGenerated.forEach((email: any, emailIndex: number) => {
          formatted += `   ${emailIndex + 1}. Generated: ${new Date(email.generatedAt).toLocaleDateString()}\n`;
          formatted += `      Tone: ${email.tone || 'Standard'}\n`;
          formatted += `      Preview: ${email.emailContent.substring(0, 200)}...\n\n`;
        });
      } else {
        formatted += `   Emails Generated: None\n`;
      }
      
      if (entry.notes) {
        formatted += `   Original Notes: ${entry.notes}\n`;
      }
      
      formatted += '\n';
    });
    
    return formatted;
  };
  
  return (
    <div className={`bg-white rounded-xl border-2 transition-all duration-200 hover:shadow-lg ${
      isSelected 
        ? 'border-primary shadow-md ring-2 ring-primary/20' 
        : 'border-gray-200 hover:border-gray-300'
    } ${isEnriched ? 'bg-gradient-to-br from-blue-50/30 to-white' : ''}`}>
      
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            {/* Selection Checkbox */}
            <button
              onClick={() => onSelect(contact.id)}
              className="flex-shrink-0 transition-colors"
            >
              {isSelected ? (
                <CheckCircle size={20} className="text-primary" />
              ) : (
                <Circle size={20} className="text-gray-400 hover:text-gray-600" />
              )}
            </button>
            
            {/* Avatar */}
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
              isEnriched ? 'bg-gradient-to-br from-blue-500 to-purple-600' : 'bg-gradient-to-br from-primary to-accent'
            }`}>
              {getInitials(contact.name)}
            </div>
            
            {/* Name and Email */}
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-lg text-gray-900 truncate">
                {contact.name}
              </h3>
              <div className="flex items-center text-sm text-gray-600 mt-1">
                <Mail size={14} className="mr-1 flex-shrink-0" />
                <span className="truncate">{renderFieldValue(contact.email, 'No email')}</span>
              </div>
            </div>
          </div>
          
          {/* Status Badges and Actions */}
          <div className="flex items-center space-x-2">
            {isMerged && (
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                Merged
              </span>
            )}
            {isEnriched && (
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium flex items-center">
                <Sparkles size={10} className="mr-1" />
                Enriched
              </span>
            )}
            <button className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100">
              <MoreHorizontal size={16} />
            </button>
          </div>
        </div>
        
        {/* Company and Role */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="flex items-center">
            <Building size={16} className="text-gray-400 mr-2 flex-shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-gray-500 uppercase tracking-wide">Company</div>
              <div className="text-sm font-medium truncate">
                {renderFieldValue(contact.company, 'No company')}
              </div>
            </div>
          </div>
          
          <div className="flex items-center">
            <User size={16} className="text-gray-400 mr-2 flex-shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-gray-500 uppercase tracking-wide">Role</div>
              <div className="text-sm font-medium truncate">
                {renderFieldValue(contact.role, 'No role')}
              </div>
            </div>
          </div>
        </div>
        
        {/* List Information */}
        {showListInfo && contact.listName && contact.listId && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-4">
            <div className="flex items-center">
              <Users size={14} className="text-gray-500 mr-2" />
              <span className="text-sm text-gray-700">From list:</span>
            </div>
            <Link 
              to={`/contacts/${contact.listId}`}
              className="text-primary hover:text-primary/80 text-sm font-medium flex items-center"
            >
              {contact.listName}
              <ExternalLink size={12} className="ml-1" />
            </Link>
          </div>
        )}
        
        {/* Quick Preview of Profile/Notes */}
        {(contact.profile !== 'Blank' || contact.notes !== 'Blank') && (
          <div className="bg-gray-50 rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FileText size={14} className="text-gray-500 mr-2" />
                <span className="text-sm font-medium text-gray-700">
                  {contact.profile !== 'Blank' ? 'Profile' : 'Notes'}
                </span>
              </div>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
              {contact.profile !== 'Blank' ? contact.profile : contact.notes}
            </p>
          </div>
        )}
        
        {/* Enrichment Preview */}
        {isEnriched && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3 border border-blue-200">
            <div className="flex items-center mb-2">
              <div className="flex items-center">
                <Search size={14} className="text-blue-600 mr-1" />
                <Sparkles size={12} className="text-purple-600" />
              </div>
              <span className="text-sm font-medium text-blue-800 ml-2">Enhanced with AI Research</span>
            </div>
            <p className="text-xs text-blue-700">
              This contact has been enriched with additional research and CEO-focused sales opportunities.
            </p>
          </div>
        )}
      </div>
      
      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-gray-200 p-6 pt-4 bg-gray-50/50">
          <div className="space-y-4">
            
            {/* Profile Section */}
            {contact.profile && contact.profile !== 'Blank' && (
              <div>
                <div className="flex items-center mb-2">
                  <User size={16} className="text-gray-500 mr-2" />
                  <h4 className="font-medium text-gray-900">Profile</h4>
                </div>
                <p className="text-sm text-gray-700 bg-white rounded-lg p-3 border">
                  {contact.profile}
                </p>
              </div>
            )}
            
            {/* Notes Section */}
            {contact.notes && contact.notes !== 'Blank' && (
              <div>
                <div className="flex items-center mb-2">
                  <FileText size={16} className="text-gray-500 mr-2" />
                  <h4 className="font-medium text-gray-900">Notes</h4>
                </div>
                <p className="text-sm text-gray-700 bg-white rounded-lg p-3 border">
                  {contact.notes}
                </p>
              </div>
            )}
            
            {/* Research Section */}
            {contact.research && contact.research !== 'Blank' && (
              <div>
                <div className="flex items-center mb-2">
                  <Search size={16} className="text-blue-600 mr-2" />
                  <h4 className="font-medium text-blue-900">AI Research</h4>
                </div>
                <div className="text-sm text-blue-800 bg-blue-50 rounded-lg p-3 border border-blue-200 max-h-32 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-sans">{contact.research}</pre>
                </div>
              </div>
            )}
            
            {/* Enhanced Notes Section */}
            {contact.enrichedNote && contact.enrichedNote !== 'Blank' && (
              <div>
                <div className="flex items-center mb-2">
                  <Sparkles size={16} className="text-purple-600 mr-2" />
                  <h4 className="font-medium text-purple-900">Enhanced Sales Notes</h4>
                </div>
                <div className="text-sm text-purple-800 bg-purple-50 rounded-lg p-3 border border-purple-200 max-h-32 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-sans">{contact.enrichedNote}</pre>
                </div>
              </div>
            )}
            
            {/* Additional Fields */}
            {additionalFields.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Additional Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {additionalFields.map(([key, value]) => (
                    <div key={key} className="bg-white rounded-lg p-3 border">
                      <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </div>
                      <div className="text-sm text-gray-900 truncate" title={String(value)}>
                        {String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Merged Records */}
            {isMerged && contact.originalRecords && (
              <div>
                <div className="flex items-center mb-3">
                  <Users size={16} className="text-blue-600 mr-2" />
                  <h4 className="font-medium text-blue-900">Original Records ({contact.originalRecords.length})</h4>
                </div>
                <div className="space-y-2">
                  {contact.originalRecords.map((record, index) => (
                    <div key={`${record.id}-${index}`} className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-blue-800">Record {index + 1}</span>
                        {record.listName && (
                          <span className="text-xs text-blue-600">from {record.listName}</span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div><span className="text-blue-600">Name:</span> {record.name}</div>
                        <div><span className="text-blue-600">Email:</span> {record.email}</div>
                        <div><span className="text-blue-600">Company:</span> {record.company}</div>
                        <div><span className="text-blue-600">Role:</span> {record.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactCard;