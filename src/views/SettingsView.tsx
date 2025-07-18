import React from 'react';
import { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { AlertCircle, CheckCircle, Loader, FileSpreadsheet, Search } from 'lucide-react';
import { useContactStore } from '../store/contactStore';
import { defaultLLMService } from '../services/llm/llmService';
import { isLLMParsingAvailable } from '../services/llmSpreadsheetParser';
import toast from 'react-hot-toast';

const SettingsView: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  
  const { 
    userProfile, 
    userCompanyProfile, 
    userCallToAction,
    userCalendarLink,
    setUserProfile, 
    setUserCompanyProfile,
    setUserCallToAction,
    setUserCalendarLink
  } = useContactStore();
  
  useEffect(() => {
    // Check if API key is set in environment
    const envApiKey = import.meta.env.VITE_LLM_API_KEY || 
                     import.meta.env.VITE_OPENAI_API_KEY || 
                     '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';
    if (envApiKey) {
      setApiKey('••••••••••••••••'); // Masked for security
    }
  }, []);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Update LLM service configuration if API key is provided
    if (apiKey && !apiKey.includes('•')) {
      defaultLLMService.updateConfig({ apiKey });
    }
    
    toast.success('Settings saved successfully');
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-6">Settings</h1>
        
        {/* AI Features Overview */}
        <div className="bg-white rounded-lg border shadow-sm p-6 mb-6">
          <h2 className="text-lg font-medium mb-4">AI-Powered Features</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-4 rounded-lg border-2 ${isLLMParsingAvailable() ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
              <h3 className="font-medium mb-2 flex items-center">
                <FileSpreadsheet size={16} className={`mr-2 ${isLLMParsingAvailable() ? 'text-green-600' : 'text-gray-400'}`} />
                Intelligent Spreadsheet Parsing
              </h3>
              <ul className="text-sm space-y-1">
                <li className={isLLMParsingAvailable() ? 'text-green-700' : 'text-gray-500'}>
                  • Automatically detects column types and formats
                </li>
                <li className={isLLMParsingAvailable() ? 'text-green-700' : 'text-gray-500'}>
                  • Extracts company names from email domains
                </li>
                <li className={isLLMParsingAvailable() ? 'text-green-700' : 'text-gray-500'}>
                  • Handles separated or combined name fields
                </li>
                <li className={isLLMParsingAvailable() ? 'text-green-700' : 'text-gray-500'}>
                  • Cleans and standardizes contact data
                </li>
              </ul>
            </div>
            
            <div className={`p-4 rounded-lg border-2 ${isLLMParsingAvailable() ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
              <h3 className="font-medium mb-2 flex items-center">
                <Search size={16} className={`mr-2 ${isLLMParsingAvailable() ? 'text-green-600' : 'text-gray-400'}`} />
                Contact Enrichment
              </h3>
              <ul className="text-sm space-y-1">
                <li className={isLLMParsingAvailable() ? 'text-green-700' : 'text-gray-500'}>
                  • Comprehensive company research
                </li>
                <li className={isLLMParsingAvailable() ? 'text-green-700' : 'text-gray-500'}>
                  • Industry analysis and trends
                </li>
                <li className={isLLMParsingAvailable() ? 'text-green-700' : 'text-gray-500'}>
                  • CEO-focused sales opportunities
                </li>
                <li className={isLLMParsingAvailable() ? 'text-green-700' : 'text-gray-500'}>
                  • Source citations and references
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <h2 className="text-lg font-medium mb-4">Email Generation Settings</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="userProfile" className="block text-sm font-medium text-gray-700 mb-1">
                Your Profile
              </label>
              <textarea
                id="userProfile"
                value={userProfile}
                onChange={(e) => setUserProfile(e.target.value)}
                placeholder="Describe your role, experience, and expertise..."
                rows={4}
                className="input w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                This will be used when generating emails to prospects
              </p>
            </div>
            
            <div className="mb-6">
              <label htmlFor="companyProfile" className="block text-sm font-medium text-gray-700 mb-1">
                Company Profile
              </label>
              <textarea
                id="companyProfile"
                value={userCompanyProfile}
                onChange={(e) => setUserCompanyProfile(e.target.value)}
                placeholder="Describe your company, products, services, and value proposition..."
                rows={4}
                className="input w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                This information will be used to customize emails to your prospects
              </p>
            </div>
            
            <div className="mb-4">
              <label htmlFor="callToAction" className="block text-sm font-medium text-gray-700 mb-1">
                Call to Action Phrase
              </label>
              <input
                id="callToAction"
                type="text"
                value={userCallToAction}
                onChange={(e) => setUserCallToAction(e.target.value)}
                placeholder="e.g., Let's schedule a quick 15-minute call to discuss..."
                className="input w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                This phrase will be used in generated emails to encourage prospect engagement
              </p>
            </div>
            
            <div className="mb-6">
              <label htmlFor="calendarLink" className="block text-sm font-medium text-gray-700 mb-1">
                Calendar Booking Link
              </label>
              <input
                id="calendarLink"
                type="url"
                value={userCalendarLink}
                onChange={(e) => setUserCalendarLink(e.target.value)}
                placeholder="https://calendly.com/your-link or https://cal.com/your-link"
                className="input w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Link to your calendar booking system (Calendly, Cal.com, etc.) for easy scheduling
              </p>
            </div>
            
            <Button type="submit">
              Save Settings
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
};

export default SettingsView;