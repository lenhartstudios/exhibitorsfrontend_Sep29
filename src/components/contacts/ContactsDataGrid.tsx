import React, { useState } from 'react';
import { Check, Mail, MoreHorizontal, Globe, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import { Contact } from '../../types';

interface ContactsDataGridProps {
  contacts: (Contact & { listId?: string; listName?: string })[];
  onGenerateEmails: (contactIds: string[]) => void;
  isGeneratingEmails?: boolean;
}

const ContactsDataGrid: React.FC<ContactsDataGridProps> = ({ 
  contacts, 
  onGenerateEmails,
  isGeneratingEmails = false
}) => {
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<keyof Contact>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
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
  const coreFields = ['name', 'email', 'company', 'role', 'profile', 'notes'];
  
  // Get all unique field names from contacts, excluding duplicates and internal fields
  const allFields = Array.from(new Set(
    contacts.flatMap(contact => Object.keys(contact))
  )).filter(field => {
    // Comprehensive list of excluded fields and duplicate variations
    const excludedFields = [
      // Internal/system fields
      'id', 'listId', 'listName',
      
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
  const displayFields = [
    ...coreFields.filter(field => allFields.includes(field)),
    ...allFields.filter(field => !coreFields.includes(field))
  ];
  
  // Show list info if we have contacts from multiple lists
  const showListInfo = contacts.some(contact => contact.listName);
  
  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center">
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
        </div>
        
        <div className="flex items-center space-x-3">
          {selectedContactIds.length > 0 && (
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
              disabled={isGeneratingEmails}
            >
              {isGeneratingEmails ? 'Generating...' : 'Generate Emails (API)'}
            </Button>
          )}
        </div>
      </div>
      
      <div className="overflow-x-auto max-h-[70vh]">
        <table className="w-full border-collapse min-w-max">
          <thead className="sticky top-0 bg-white z-10">
            <tr>
              <th className="w-10 px-4 py-3 border-b bg-gray-50">
                <span className="sr-only">Select</span>
              </th>
              {showListInfo && (
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b bg-gray-50 whitespace-nowrap">
                  List
                </th>
              )}
              {displayFields.map((field) => (
                <th 
                  key={field}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b bg-gray-50 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort(field as keyof Contact)}
                >
                  {field}
                  {sortField === field && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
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
                <td colSpan={displayFields.length + (showListInfo ? 3 : 2)} className="text-center py-8 text-gray-500">
                  No contacts found. Import contacts to get started.
                </td>
              </tr>
            ) : (
              sortedContacts.map((contact) => (
                <tr 
                  key={contact.id} 
                  className={`hover:bg-gray-50 ${selectedContactIds.includes(contact.id) ? 'bg-primary/5' : ''}`}
                >
                  <td className="w-10 px-4 py-3 text-center">
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                      checked={selectedContactIds.includes(contact.id)}
                      onChange={() => toggleSelectContact(contact.id)}
                    />
                  </td>
                  {showListInfo && (
                    <td className="px-4 py-3 text-sm whitespace-nowrap">
                      {contact.listName && contact.listId ? (
                        <Link 
                          to={`/contacts/${contact.listId}`}
                          className="text-primary hover:text-primary/80 flex items-center"
                        >
                          {contact.listName}
                          <ExternalLink size={12} className="ml-1" />
                        </Link>
                      ) : (
                        <span className="text-gray-400 italic">Unknown</span>
                      )}
                    </td>
                  )}
                  {displayFields.map((field) => (
                    <td key={field} className="px-4 py-3 text-sm whitespace-nowrap">
                      {contact[field] === 'Blank' ? (
                        <span className="text-gray-400 italic">Blank</span>
                      ) : (
                        contact[field]
                      )}
                    </td>
                  ))}
                  <td className="w-10 px-4 py-3">
                    <button className="p-1 rounded-full text-gray-400 hover:text-gray-600">
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContactsDataGrid;