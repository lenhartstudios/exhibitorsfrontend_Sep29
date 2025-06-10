import React, { useState } from 'react';
import { AlertTriangle, Users, Eye, EyeOff, ExternalLink, Building, Mail, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import { DuplicateGroup } from '../../utils/duplicateDetection';

interface DuplicateContactsPanelProps {
  duplicateGroups: DuplicateGroup[];
  isVisible: boolean;
  onToggleVisibility: () => void;
}

const DuplicateContactsPanel: React.FC<DuplicateContactsPanelProps> = ({
  duplicateGroups,
  isVisible,
  onToggleVisibility
}) => {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  
  const toggleGroupExpansion = (groupId: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    setExpandedGroups(newExpanded);
  };
  
  const totalDuplicates = duplicateGroups.reduce((sum, group) => sum + group.contacts.length, 0);
  const exactGroups = duplicateGroups.filter(group => group.matchType === 'exact');
  const similarGroups = duplicateGroups.filter(group => group.matchType === 'similar');
  
  if (duplicateGroups.length === 0) return null;
  
  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <AlertTriangle size={20} className="text-warning mr-2" />
            <h2 className="font-medium">Potential Duplicate Contacts</h2>
            <span className="ml-2 bg-warning/10 text-warning text-xs font-medium px-2 py-1 rounded-full">
              {duplicateGroups.length} groups
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
            onClick={onToggleVisibility}
          >
            {isVisible ? 'Hide' : 'Show'} Duplicates
          </Button>
        </div>
        
        {isVisible && (
          <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-semibold text-gray-900">{totalDuplicates}</div>
              <div className="text-gray-500">Total Contacts</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-error">{exactGroups.length}</div>
              <div className="text-gray-500">Exact Matches</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-warning">{similarGroups.length}</div>
              <div className="text-gray-500">Similar Matches</div>
            </div>
          </div>
        )}
      </div>
      
      {isVisible && (
        <div className="max-h-96 overflow-y-auto">
          {duplicateGroups.map((group) => (
            <div key={group.id} className="border-b last:border-b-0">
              <div 
                className="p-4 hover:bg-gray-50 cursor-pointer"
                onClick={() => toggleGroupExpansion(group.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-3 ${
                      group.matchType === 'exact' ? 'bg-error' : 'bg-warning'
                    }`} />
                    <div>
                      <div className="font-medium">
                        {group.contacts.length} contacts • {group.matchType} match
                      </div>
                      <div className="text-sm text-gray-500">
                        Matching: {group.matchFields.join(', ')}
                      </div>
                    </div>
                  </div>
                  <div className="text-gray-400">
                    {expandedGroups.has(group.id) ? '−' : '+'}
                  </div>
                </div>
              </div>
              
              {expandedGroups.has(group.id) && (
                <div className="px-4 pb-4 bg-gray-50">
                  <div className="space-y-3">
                    {group.contacts.map((contact, index) => (
                      <div key={contact.id} className="bg-white rounded-lg p-3 border">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center mb-2">
                              <Users size={14} className="text-gray-400 mr-2" />
                              <span className="font-medium text-gray-900">{contact.name}</span>
                              {index === 0 && (
                                <span className="ml-2 bg-primary/10 text-primary text-xs px-2 py-1 rounded">
                                  Primary
                                </span>
                              )}
                            </div>
                            
                            <div className="space-y-1 text-sm text-gray-600">
                              {contact.email && contact.email !== 'Blank' && (
                                <div className="flex items-center">
                                  <Mail size={12} className="mr-2 flex-shrink-0" />
                                  <span className="truncate">{contact.email}</span>
                                </div>
                              )}
                              {contact.company && contact.company !== 'Blank' && (
                                <div className="flex items-center">
                                  <Building size={12} className="mr-2 flex-shrink-0" />
                                  <span className="truncate">{contact.company}</span>
                                </div>
                              )}
                              {contact.role && contact.role !== 'Blank' && (
                                <div className="flex items-center">
                                  <User size={12} className="mr-2 flex-shrink-0" />
                                  <span className="truncate">{contact.role}</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="mt-2">
                              <Link 
                                to={`/contacts/${contact.listId}`}
                                className="text-primary hover:text-primary/80 text-xs flex items-center"
                              >
                                {contact.listName}
                                <ExternalLink size={10} className="ml-1" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-800">
                      <strong>Recommendation:</strong> Review these contacts to determine if they represent the same person. 
                      Consider merging or removing duplicates to maintain data quality.
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DuplicateContactsPanel;