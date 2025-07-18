import React, { useState } from 'react';
import { Check, Mail, MoreHorizontal, Globe, ExternalLink, ChevronDown, ChevronRight, Users, Search, Sparkles, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import ContactsViewToggle from './ContactsViewToggle';
import ContactsCardView from './ContactsCardView';
import { Contact } from '../../types';

interface ContactsDataGridProps {
  contacts: (Contact & { listId?: string; listName?: string })[];
  onGenerateEmails: (contactIds: string[]) => void;
  onEnrichContacts: (contactIds: string[]) => void;
  isGeneratingEmails?: boolean;
  isEnrichingContacts?: boolean;
  onExportContacts?: () => void;
}

const ContactsDataGrid: React.FC<ContactsDataGridProps> = ({ 
  contacts, 
  onGenerateEmails,
  onEnrichContacts,
  isGeneratingEmails = false,
  isEnrichingContacts = false,
  onExportContacts
}) => {
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<keyof Contact>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [expandedMergedContacts, setExpandedMergedContacts] = useState<Set<string>>(new Set());
  const [view, setView] = useState<'table' | 'cards'>('table');
  
  const toggleSelectAll = () => {
    if (selectedContactIds.length === contacts.length) {
      setSelectedContactIds([]);
    } else {
      setSelectedContactIds(contacts.map(contact => contact.id));
    }
  };
  
  const toggleSelectContact = (contactId: string) => {
    if (selectedContactIds.includes(contactId)) {
      setSelectedContactIds(selectedContactIds.filter(id => id !== contactId));
    } else {
      setSelectedContactIds([...selectedContactIds, contactId]);
    }
  };
  
  const handleSort = (field: keyof Contact) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
  const toggleMergedContactExpansion = (contactId: string) => {
    const newExpanded = new Set(expandedMergedContacts);
    if (newExpanded.has(contactId)) {
      newExpanded.delete(contactId);
    } else {
      newExpanded.add(contactId);
    }
    setExpandedMergedContacts(newExpanded);
  };
  
  const sortedContacts = [...contacts].sort((a, b) => {
    const aValue = a[sortField]?.toString() || '';
    const bValue = b[sortField]?.toString() || '';
    
    if (sortDirection === 'asc') {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });

  // Define core fields in the order we want them displayed
  const coreFields = ['name', 'email', 'company', 'role', 'profile', 'notes', 'research', 'enrichedNote'];
  
  // Get all unique field names from contacts, excluding duplicates and internal fields
  const allFields = Array.from(new Set(
    contacts.flatMap(contact => Object.keys(contact))
  )).filter(field => {
    // Comprehensive list of excluded fields and duplicate variations
    const excludedFields = [
      // Internal/system fields
      'id', 'listId', 'listName', 'mergedFrom', 'originalRecords',
      
      // Name variations (redundant with 'name')
      'firstName', 'lastName', 'first name', 'last name', 'firstname', 'lastname',
      'fullname', 'full name', 'full_name', 'fname', 'lname', 'f_name', 'l_name',
      'given name', 'given_name', 'givenname', 'family name', 'family_name', 'familyname',
      'surname', 'forename', 'middle name', 'middle_name', 'middlename',
      'contact name', 'contact_name', 'contactname', 'person name', 'person_name', 'personname',
      'individual name', 'individual_name', 'individualname', 'client name', 'client_name', 'clientname',
      
      // Email variations (redundant with 'email')
      'emailaddress', 'email address', 'email_address', 'e-mail', 'e_mail', 'e mail',
      'contact email', 'contact_email', 'contactemail', 'work email', 'work_email', 'workemail',
      'business email', 'business_email', 'businessemail', 'primary email', 'primary_email', 'primaryemail',
      'email id', 'email_id', 'emailid', 'mail', 'mail address', 'mail_address', 'mailaddress',
      'electronic mail', 'electronic_mail', 'electronicmail', 'email addr', 'email_addr', 'emailaddr',
      
      // Company variations (redundant with 'company')
      'companyname', 'company name', 'company_name', 'organization', 'organisation', 'org',
      'business', 'business name', 'business_name', 'businessname', 'employer', 'workplace',
      'firm', 'corporation', 'corp', 'enterprise', 'agency', 'institution',
      'company title', 'company_title', 'companytitle', 'org name', 'org_name', 'orgname',
      'organization name', 'organization_name', 'organizationname', 'work place', 'work_place', 'workplace',
      'client company', 'client_company', 'clientcompany', 'account', 'account name', 'account_name', 'accountname',
      
      // Role/Position variations (redundant with 'role')
      'jobtitle', 'job title', 'job_title', 'position', 'title', 'designation',
      'job role', 'job_role', 'jobrole', 'work title', 'work_title', 'worktitle',
      'occupation', 'profession', 'function', 'responsibility', 'department',
      'job position', 'job_position', 'jobposition', 'work role', 'work_role', 'workrole',
      'professional title', 'professional_title', 'professionaltitle', 'rank', 'level',
      'job function', 'job_function', 'jobfunction', 'career', 'post', 'appointment',
      'job description', 'job_description', 'jobdescription', 'role title', 'role_title', 'roletitle',
      
      // Profile/Bio variations (redundant with 'profile')
      'bio', 'biography', 'about', 'description', 'background', 'summary',
      'professional background', 'professional_background', 'professionalbackground',
      'experience', 'expertise', 'skills', 'qualifications', 'credentials',
      'linkedin', 'linkedin profile', 'linkedin_profile', 'linkedinprofile',
      'linkedin url', 'linkedin_url', 'linkedinurl', 'social profile', 'social_profile', 'socialprofile',
      'personal info', 'personal_info', 'personalinfo', 'personal information', 'personal_information', 'personalinformation',
      'about me', 'about_me', 'aboutme', 'intro', 'introduction', 'overview',
      'professional summary', 'professional_summary', 'professionalsummary',
      'career summary', 'career_summary', 'careersummary', 'work experience', 'work_experience', 'workexperience',
      
      // Notes/Comments variations (redundant with 'notes')
      'comments', 'remarks', 'observations', 'additional info', 'additional_info', 'additionalinfo',
      'additional information', 'additional_information', 'additionalinformation',
      'extra info', 'extra_info', 'extrainfo', 'extra information', 'extra_information', 'extrainformation',
      'details', 'misc', 'miscellaneous', 'other', 'other info', 'other_info', 'otherinfo',
      'memo', 'memorandum', 'note', 'annotation', 'comment', 'remark',
      'special notes', 'special_notes', 'specialnotes', 'internal notes', 'internal_notes', 'internalnotes',
      'follow up', 'follow_up', 'followup', 'action items', 'action_items', 'actionitems',
      
      // Phone/Contact variations (often not needed in email context)
      'phone', 'phone number', 'phone_number', 'phonenumber', 'tel', 'telephone',
      'mobile', 'mobile number', 'mobile_number', 'mobilenumber', 'cell', 'cellphone',
      'contact number', 'contact_number', 'contactnumber', 'work phone', 'work_phone', 'workphone',
      'business phone', 'business_phone', 'businessphone', 'office phone', 'office_phone', 'officephone',
      
      // Address variations (often not needed in email context)
      'address', 'street address', 'street_address', 'streetaddress', 'location',
      'city', 'state', 'country', 'zip', 'zipcode', 'zip code', 'zip_code',
      'postal code', 'postal_code', 'postalcode', 'region', 'province',
      
      // Date/Time variations (often metadata)
      'created', 'created at', 'created_at', 'createdat', 'date created', 'date_created', 'datecreated',
      'updated', 'updated at', 'updated_at', 'updatedat', 'date updated', 'date_updated', 'dateupdated',
      'modified', 'modified at', 'modified_at', 'modifiedat', 'last modified', 'last_modified', 'lastmodified',
      'timestamp', 'date', 'time', 'datetime', 'date time', 'date_time',
      
      // Status/Category variations (often metadata)
      'status', 'category', 'type', 'group', 'segment', 'classification',
      'tag', 'tags', 'label', 'labels', 'priority', 'importance',
      'lead status', 'lead_status', 'leadstatus', 'contact status', 'contact_status', 'contactstatus',
      
      // ID variations (system fields)
      'contact id', 'contact_id', 'contactid', 'person id', 'person_id', 'personid',
      'client id', 'client_id', 'clientid', 'customer id', 'customer_id', 'customerid',
      'lead id', 'lead_id', 'leadid', 'prospect id', 'prospect_id', 'prospectid',
      'record id', 'record_id', 'recordid', 'row id', 'row_id', 'rowid',
      
      // Social media variations (often redundant with profile)
      'twitter', 'facebook', 'instagram', 'youtube', 'tiktok', 'snapchat',
      'social media', 'social_media', 'socialmedia', 'website', 'web site', 'web_site',
      'homepage', 'home page', 'home_page', 'url', 'link', 'links',
      
      // Industry/Sector variations
      'industry', 'sector', 'field', 'domain', 'vertical', 'market',
      'business type', 'business_type', 'businesstype', 'company type', 'company_type', 'companytype',
      
      // Size/Revenue variations
      'company size', 'company_size', 'companysize', 'revenue', 'turnover',
      'employees', 'employee count', 'employee_count', 'employeecount', 'headcount', 'staff count', 'staff_count', 'staffcount'
    ];
    
    return !excludedFields.includes(field.toLowerCase().trim());
  });
  
  // Combine core fields with any additional unique fields, maintaining order
  let displayFields = [
    ...coreFields.filter(field => allFields.includes(field)),
    ...allFields.filter(field => !coreFields.includes(field))
  ];
  
  // Add contact history field if any contacts have history
  const hasContactHistory = contacts.some(contact => contact.contactHistory && contact.contactHistory.length > 0);
  if (hasContactHistory && !displayFields.includes('contactHistory')) {
    displayFields.splice(displayFields.indexOf('enrichedNote') + 1, 0, 'contactHistory');
  }
  
  // Show list info if we have contacts from multiple lists
  const showListInfo = contacts.some(contact => contact.listName);
  
  // Check if a contact is merged
  const isMergedContact = (contact: Contact) => {
    return contact.originalRecords && Array.isArray(contact.originalRecords) && contact.originalRecords.length > 1;
  };
  
  // Check if a contact has been enriched
  const isEnrichedContact = (contact: Contact) => {
    return contact.research || contact.enrichedNote;
  };
  
  // Helper function to safely render field values
  const renderFieldValue = (value: any, field: string): string => {
    if (value === null || value === undefined || value === '') {
      return 'Blank';
    }
    
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    
    // Truncate long text fields for better display
    const stringValue = String(value);
    if ((field === 'research' || field === 'enrichedNote' || field === 'profile' || field === 'notes') && stringValue.length > 100) {
      return stringValue.substring(0, 100) + '...';
    }
    
    return stringValue;
  };
  
  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-4">
          <label className="inline-flex items-center">
            <input 
              type="checkbox" 
              className="rounded border-gray-300 text-primary focus:ring-primary"
              checked={selectedContactIds.length === contacts.length && contacts.length > 0}
              onChange={toggleSelectAll}
            />
            <span className="ml-2 text-sm font-medium">
              {selectedContactIds.length} selected
            </span>
          </label>
          
          <ContactsViewToggle view={view} onViewChange={setView} />
        </div>
        
        <div className="flex items-center space-x-3">
          {selectedContactIds.length > 0 && (
            <>
              <Button
                variant="outline"
                leftIcon={isEnrichingContacts ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
                ) : (
                  <div className="flex items-center">
                    <Search size={14} className="mr-1" />
                    <Sparkles size={12} />
                  </div>
                )}
                onClick={() => onEnrichContacts(selectedContactIds)}
                disabled={isEnrichingContacts || isGeneratingEmails}
              >
                {isEnrichingContacts ? 'Enriching...' : 'Enrich Contacts'}
              </Button>
              
              <Button
                leftIcon={isGeneratingEmails ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  <div className="flex items-center">
                    <Mail size={14} className="mr-1" />
                    <Globe size={12} />
                  </div>
                )}
                onClick={() => onGenerateEmails(selectedContactIds)}
                disabled={isGeneratingEmails || isEnrichingContacts}
              >
                {isGeneratingEmails ? 'Generating...' : 'Generate Emails (API)'}
              </Button>
            </>
          )}
          
          {onExportContacts && (
            <Button
              variant="outline"
              leftIcon={<Download size={16} />}
              onClick={onExportContacts}
            >
              Export Contacts
            </Button>
          )}
        </div>
      </div>
      
      {view === 'cards' ? (
        <div className="p-4">
          <ContactsCardView
            contacts={sortedContacts}
            selectedContactIds={selectedContactIds}
            onSelectContact={toggleSelectContact}
            onSelectAll={toggleSelectAll}
            showListInfo={showListInfo}
          />
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[70vh]">
          <table className="w-full border-collapse min-w-max">
            <thead className="sticky top-0 bg-white z-10">
              <tr>
                <th className="w-10 px-4 py-3 border-b bg-gray-50">
                  <span className="sr-only">Select</span>
                </th>
                <th className="w-8 px-2 py-3 border-b bg-gray-50">
                  <span className="sr-only">Expand</span>
                </th>
                {showListInfo && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b bg-gray-50 whitespace-nowrap">
                    List
                  </th>
                )}
                {displayFields.map((field) => (
                  <th 
                    key={field}
                    className={`px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b bg-gray-50 whitespace-nowrap cursor-pointer hover:bg-gray-100 ${
                      field === 'research' || field === 'enrichedNote' ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => handleSort(field as keyof Contact)}
                  >
                    <div className="flex items-center">
                      {field === 'research' && <Search size={12} className="mr-1 text-blue-600" />}
                      {field === 'enrichedNote' && <Sparkles size={12} className="mr-1 text-blue-600" />}
                      {field === 'contactHistory' && <Users size={12} className="mr-1 text-indigo-600" />}
                      {field}
                      {sortField === field && (
                        <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </div>
                  </th>
                ))}
                <th className="w-10 px-4 py-3 border-b bg-gray-50">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sortedContacts.length === 0 ? (
                <tr>
                  <td colSpan={displayFields.length + (showListInfo ? 4 : 3)} className="text-center py-8 text-gray-500">
                    No contacts found. Import contacts to get started.
                  </td>
                </tr>
              ) : (
                sortedContacts.map((contact) => (
                  <React.Fragment key={contact.id}>
                    <tr 
                      className={`hover:bg-gray-50 ${selectedContactIds.includes(contact.id) ? 'bg-primary/5' : ''} ${
                        isEnrichedContact(contact) ? 'bg-blue-50/30' : ''
                      }`}
                    >
                      <td className="w-10 px-4 py-3 text-center">
                        <input 
                          type="checkbox" 
                          className="rounded border-gray-300 text-primary focus:ring-primary"
                          checked={selectedContactIds.includes(contact.id)}
                          onChange={() => toggleSelectContact(contact.id)}
                        />
                      </td>
                      <td className="w-8 px-2 py-3 text-center">
                        {isMergedContact(contact) && (
                          <button
                            onClick={() => toggleMergedContactExpansion(contact.id)}
                            className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                            title="Expand to see original records"
                          >
                            {expandedMergedContacts.has(contact.id) ? (
                              <ChevronDown size={14} />
                            ) : (
                              <ChevronRight size={14} />
                            )}
                          </button>
                        )}
                      </td>
                      {showListInfo && (
                        <td className="px-4 py-3 text-sm whitespace-nowrap">
                          {contact.listName && contact.listId ? (
                            <div className="flex items-center">
                              <Link 
                                to={`/contacts/${contact.listId}`}
                                className="text-primary hover:text-primary/80 flex items-center"
                              >
                                {contact.listName}
                                <ExternalLink size={12} className="ml-1" />
                              </Link>
                              {isMergedContact(contact) && (
                                <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                  Merged
                                </span>
                              )}
                              {isEnrichedContact(contact) && (
                                <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                                  Enriched
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">Unknown</span>
                          )}
                        </td>
                      )}
                      {displayFields.map((field) => {
                        const value = renderFieldValue(contact[field], field);
                        const isEnrichmentField = field === 'research' || field === 'enrichedNote';
                        const isHistoryField = field === 'contactHistory';
                        
                        return (
                          <td 
                            key={field} 
                            className={`px-4 py-3 text-sm whitespace-nowrap ${
                              isEnrichmentField ? 'bg-blue-50/50' : isHistoryField ? 'bg-indigo-50/50' : ''
                            }`}
                            title={value !== 'Blank' && value.length > 100 ? contact[field] : undefined}
                          >
                            {field === 'contactHistory' ? (
                              contact.contactHistory && contact.contactHistory.length > 0 ? (
                                <span className="text-indigo-900">
                                  {contact.contactHistory.length} list{contact.contactHistory.length !== 1 ? 's' : ''}
                                </span>
                              ) : (
                                <span className="text-gray-400 italic">No history</span>
                              )
                            ) : value === 'Blank' ? (
                              <span className="text-gray-400 italic">
                                {isEnrichmentField ? 'Not enriched' : 'Blank'}
                              </span>
                            ) : (
                              <span className={isEnrichmentField ? 'text-blue-900' : isHistoryField ? 'text-indigo-900' : ''}>
                                {value}
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td className="w-10 px-4 py-3">
                        <button className="p-1 rounded-full text-gray-400 hover:text-gray-600">
                          <MoreHorizontal size={16} />
                        </button>
                      </td>
                    </tr>
                    
                    {/* Expanded merged contact details */}
                    {isMergedContact(contact) && expandedMergedContacts.has(contact.id) && (
                      <tr className="bg-blue-50">
                        <td colSpan={displayFields.length + (showListInfo ? 4 : 3)} className="px-4 py-4">
                          <div className="space-y-3">
                            <div className="flex items-center text-sm font-medium text-blue-800 mb-3">
                              <Users size={16} className="mr-2" />
                              Original Records ({contact.originalRecords?.length || 0})
                            </div>
                            
                            {contact.originalRecords?.map((originalRecord, index) => (
                              <div key={`${originalRecord.id}-${index}`} className="bg-white rounded-lg border p-4 ml-6">
                                <div className="flex items-center justify-between mb-3">
                                  <div className="flex items-center">
                                    <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded font-medium">
                                      Record {index + 1}
                                    </span>
                                    {originalRecord.listName && (
                                      <span className="ml-2 text-sm text-gray-600">
                                        from {originalRecord.listName}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-sm">
                                  {displayFields.map((field) => {
                                    const value = renderFieldValue(originalRecord[field], field);
                                    if (!value || value === 'Blank') return null;
                                    
                                    return (
                                      <div key={field}>
                                        <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">
                                          {field}
                                        </div>
                                        <div className="text-gray-900">
                                          {value}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ContactsDataGrid;