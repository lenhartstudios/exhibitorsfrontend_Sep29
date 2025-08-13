import React, { useState } from 'react';
import { AlertTriangle, Users, Eye, EyeOff, ExternalLink, Building, Mail, User, UserCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import MergeContactsModal from './MergeContactsModal';
import { DuplicateGroup } from '../../utils/duplicateDetection';
import { useContactStore } from '../../store/contactStore';
import toast from 'react-hot-toast';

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
  const [selectedGroupForMerge, setSelectedGroupForMerge] = useState<DuplicateGroup | null>(null);
  
  const { mergeContacts, ignoreDuplicateGroup, unignoreDuplicateGroup, isGroupIgnored } = useContactStore();
  
  const toggleGroupExpansion = (groupId: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    setExpandedGroups(newExpanded);
  };
  
  const handleMergeContacts = (primaryContactId: string, duplicateContactIds: string[]) => {
    mergeContacts(primaryContactId, duplicateContactIds);
    setSelectedGroupForMerge(null);
    toast.success('Contacts merged successfully');
  };
  
  const handleIgnoreGroup = (group: DuplicateGroup) => {
    ignoreDuplicateGroup(group.id);
    toast.success('Duplicate group ignored');
  };
  
  const handleUnignoreGroup = (group: DuplicateGroup) => {
    unignoreDuplicateGroup(group.id);
    toast.success('Duplicate group unignored');
  };
  
  // Filter out ignored groups
  const visibleGroups = duplicateGroups.filter(group => !isGroupIgnored(group.id));
  const ignoredGroups = duplicateGroups.filter(group => isGroupIgnored(group.id));
  
  const totalDuplicates = visibleGroups.reduce((sum, group) => sum + group.contacts.length, 0);
  const exactGroups = visibleGroups.filter(group => group.matchType === 'exact');
  const similarGroups = visibleGroups.filter(group => group.matchType === 'similar');
  
  if (duplicateGroups.length === 0) return null;
  
  return (
    <>
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <AlertTriangle size={20} className="text-warning mr-2" />
              <h2 className="font-medium">Potential Duplicate Contacts</h2>
              <span className="ml-2 bg-warning/10 text-warning text-xs font-medium px-2 py-1 rounded-full">
                {visibleGroups.length === 1 ? "group" : "groups"} 
              </span>
              {ignoredGroups.length > 0 && (
                <span className="ml-2 bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded-full">
                  {ignoredGroups.length} ignored
                </span>
              )}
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
            {visibleGroups.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Users size={40} className="mx-auto mb-3 text-gray-400" />
                <p>No duplicate groups to review</p>
                {ignoredGroups.length > 0 && (
                  <p className="text-sm mt-2">
                    {ignoredGroups.length} groups have been ignored
                  </p>
                )}
              </div>
            ) : (
              visibleGroups.map((group) => (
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
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<UserCheck size={14} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedGroupForMerge(group);
                          }}
                        >
                          Merge Contacts
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<X size={14} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleIgnoreGroup(group);
                          }}
                        >
                          Ignore
                        </Button>
                        <div className="text-gray-400">
                          {expandedGroups.has(group.id) ? '−' : '+'}
                        </div>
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
                                  {contact.email && contact.email !== '' && (
                                    <div className="flex items-center">
                                      <Mail size={12} className="mr-2 flex-shrink-0" />
                                      <span className="truncate">{contact.email}</span>
                                    </div>
                                  )}
                                  {contact.company && contact.company !== '' && (
                                    <div className="flex items-center">
                                      <Building size={12} className="mr-2 flex-shrink-0" />
                                      <span className="truncate">{contact.company}</span>
                                    </div>
                                  )}
                                  {contact.role && contact.role !== '' && (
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
                          <strong>Actions:</strong> Use "Merge Contacts" to combine these contacts into one, or "Ignore" if they are intentionally separate contacts.
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
            
            {/* Show ignored groups section if any exist */}
            {ignoredGroups.length > 0 && (
              <div className="border-t bg-gray-50">
                <div className="p-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">
                    Ignored Groups ({ignoredGroups.length})
                  </h3>
                  <div className="space-y-2">
                    {ignoredGroups.map((group) => (
                      <div key={group.id} className="flex items-center justify-between p-2 bg-white rounded border">
                        <div className="text-sm text-gray-600">
                          {group.contacts.length} contacts • {group.matchType} match
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUnignoreGroup(group)}
                        >
                          Unignore
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Merge Modal */}
      {selectedGroupForMerge && (
        <MergeContactsModal
          contacts={selectedGroupForMerge.contacts}
          onMerge={handleMergeContacts}
          onClose={() => setSelectedGroupForMerge(null)}
        />
      )}
    </>
  );
};

export default DuplicateContactsPanel;