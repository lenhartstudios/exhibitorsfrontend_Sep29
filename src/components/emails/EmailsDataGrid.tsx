import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, CheckCircle, Globe, ExternalLink, Edit2, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import Button from '../ui/Button';
import EmailEditor from './EmailEditor';
import { Contact, GeneratedEmail } from '../../types';

interface EmailsDataGridProps {
  emailsData: Array<{
    contactId: string;
    emailData: GeneratedEmail;
    contact: Contact | null;
    listInfo: { id: string; name: string } | null;
  }>;
  sortField: 'name' | 'company' | 'listName' | 'lastGeneratedAt';
  sortDirection: 'asc' | 'desc';
  onSort: (field: 'name' | 'company' | 'listName' | 'lastGeneratedAt') => void;
}

const EmailsDataGrid: React.FC<EmailsDataGridProps> = ({ emailsData, sortField, sortDirection, onSort }) => {
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [copiedEmailId, setCopiedEmailId] = useState<string | null>(null);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  const handleCopy = (emailContent: string, contactId: string) => {
    navigator.clipboard.writeText(emailContent);
    setCopiedEmailId(contactId);

    setTimeout(() => {
      setCopiedEmailId(null);
    }, 2000);
  };

  const handleRowSelection = (contactId: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedRows(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedRows.size === emailsData.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(emailsData.map((item) => item.contactId)));
    }
  };

  const handleExport = () => {
    if (selectedRows.size === 0) return;

    const selectedData = emailsData.filter((item) => selectedRows.has(item.contactId));

    const exportData = selectedData.map((item) => ({
      'Contact Name': item.emailData.data?.parameters?.prospectName || 'N/A',
      Email: item.emailData.data?.parameters?.prospectEmail || 'N/A',
      Company: item.emailData.data?.parameters?.prospectCompany || 'N/A',
      Role: item.emailData.data?.parameters?.prospectRole || 'N/A',
      Profile: item.emailData.data?.parameters?.prospectProfile || 'N/A',
      Notes: item.emailData.data?.parameters?.prospectNotes || 'N/A',
      'Generated Date': new Date(item.emailData.data?.lastGeneratedAt || Date.now()).toLocaleDateString(),
      // 'Email Subject': item.emailData.data?.emailContent?.data?.subject,
      'Email Body': item.emailData.data?.emailContent?.data?.body || 'N/A',
      // 'User Company Profile': item.emailData.data?.parameters?.userCompanyProfile,
      // 'User Profile': item.emailData.data?.parameters?.userProfile,
      // 'Tradeshow Name': item.emailData.data?.parameters?.tradeshowName,
      // 'Tone': item.emailData.data?.parameters?.tone || 'N/A',
      // 'Phrases to Include': item.emailData.data?.parameters?.phrasesToInclude?.join(', ') || 'N/A',
      // 'Phrases to Exclude': item.emailData.data?.parameters?.phrasesToExclude?.join(', ') || 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Contacts and Emails');

    // // Auto-size columns
    // const colWidths = Object.keys(exportData[0]).map(key => {
    //   const maxLength = Math.max(
    //     key.length,
    //     ...exportData.map(row => String(row[key as keyof typeof row]).length)
    //   );
    //   return { wch: maxLength };
    // });
    // ws['!cols'] = colWidths;

    const listName = emailsData[0].listInfo?.name || 'contact-emails-export';
    const tradeshowName = emailsData[0].emailData.data?.parameters?.tradeshowName || 'unknown-tradeshow';

    XLSX.writeFile(
      wb,
      `${listName}-${tradeshowName}-contacts-emails-export-${new Date().toISOString().replace(/:/g, '-').replace(/\..+/, '')}.xlsx`,
    );
  };

  const selectedEmailData = selectedEmailId ? emailsData.find((item) => item.contactId === selectedEmailId) : null;

  return (
    <>
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="font-medium">Generated Emails Count: {emailsData.length}</h2>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-600">
              {selectedRows.size} of {emailsData.length} selected
            </span>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download size={14} />}
              onClick={handleExport}
              disabled={selectedRows.size === 0}
            >
              Export Selected ({selectedRows.size})
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  <input
                    type="checkbox"
                    checked={selectedRows.size === emailsData.length && emailsData.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                  onClick={() => onSort('name')}
                >
                  Contact
                  {sortField === 'name' && <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>}
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                  onClick={() => onSort('company')}
                >
                  Company
                  {sortField === 'company' && <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>}
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                  onClick={() => onSort('listName')}
                >
                  List
                  {sortField === 'listName' && <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  Email Preview
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100"
                  onClick={() => onSort('lastGeneratedAt')}
                >
                  Generated
                  {sortField === 'lastGeneratedAt' && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {emailsData.map(({ contactId, emailData, listInfo }) => (
                <tr key={contactId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.has(contactId)}
                      onChange={() => handleRowSelection(contactId)}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <div className="font-medium text-gray-900">
                        {emailData.data?.parameters?.prospectName || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">{emailData.data?.parameters?.prospectEmail || 'N/A'}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {emailData.data?.parameters?.prospectCompany === '' ||
                    !emailData.data?.parameters?.prospectCompany ? (
                      <span className="text-gray-400 italic">No company provided</span>
                    ) : (
                      emailData.data.parameters.prospectCompany
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {listInfo && (
                      <Link
                        to={`/emails/${listInfo.id}`}
                        className="text-primary hover:text-primary/80 flex items-center"
                      >
                        {listInfo.name}
                        <span>
                          <ExternalLink size={16} className="ml-1" />
                        </span>
                      </Link>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900 max-w-xs">
                    <div className="truncate">
                      {emailData.data?.emailContent?.data?.body
                        ? `${emailData.data.emailContent.data.body.substring(0, 100)}...`
                        : 'No email content available'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Globe size={12} className="text-green-600 mr-1" />
                      {emailData.data?.lastGeneratedAt
                        ? new Date(emailData.data.lastGeneratedAt).toLocaleDateString()
                        : 'N/A'}
                    </div>
                    <div className="text-xs text-gray-400">
                      {emailData.data?.lastGeneratedAt
                        ? new Date(emailData.data.lastGeneratedAt).toLocaleTimeString()
                        : 'N/A'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={copiedEmailId === contactId ? <CheckCircle size={14} /> : <Copy size={14} />}
                        onClick={() => handleCopy(emailData.data?.emailContent?.data?.body || '', contactId)}
                      >
                        {copiedEmailId === contactId ? 'Copied!' : 'Copy'}
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<Edit2 size={14} />}
                        onClick={() => setSelectedEmailId(contactId)}
                      >
                        Edit
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Email Editor Modal */}
      {selectedEmailData && selectedEmailData.contact && (
        <EmailEditor
          contact={selectedEmailData.contact}
          emailData={selectedEmailData.emailData}
          onClose={() => setSelectedEmailId(null)}
        />
      )}
    </>
  );
};

export default EmailsDataGrid;
