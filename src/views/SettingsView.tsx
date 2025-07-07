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
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'success' | 'error'>('unknown');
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
  
  const testLLMConnection = async () => {
    setIsTestingConnection(true);
    setConnectionStatus('unknown');
    
    try {
      // Update API key if provided
      if (apiKey && !apiKey.includes('•')) {
        defaultLLMService.updateConfig({ apiKey });
      }
      
      const isConnected = await defaultLLMService.testConnection();
      setConnectionStatus(isConnected ? 'success' : 'error');
      
      if (isConnected) {
        toast.success('LLM connection successful!');
      } else {
        toast.error('LLM connection failed. Please check your API key and settings.');
      }
    } catch (error) {
      console.error('Connection test error:', error);
      setConnectionStatus('error');
      toast.error(`Connection test failed: ${error.message}`);
    } finally {
      setIsTestingConnection(false);
    }
  };
  
  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-6">Settings</h1>
        
        {/* LLM Configuration */}
        <div className="bg-white rounded-lg border shadow-sm p-6 mb-6">
          <h2 className="text-lg font-medium mb-4">LLM Configuration</h2>
          
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center mb-2">
              <div className="flex items-center">
                {isLLMParsingAvailable() ? (
                  <>
                    <CheckCircle size={16} className="text-green-600 mr-2" />
                    <span className="text-sm font-medium text-blue-800">LLM Features Active</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={16} className="text-yellow-600 mr-2" />
                    <span className="text-sm font-medium text-blue-800">LLM Features Inactive</span>
                  </>
                )}
              </div>
            </div>
            <p className="text-xs text-blue-700">
              {isLLMParsingAvailable() 
                ? 'AI-powered contact enrichment and intelligent spreadsheet parsing are available.'
                : 'Configure your API key below to enable AI-powered features including intelligent spreadsheet parsing and contact enrichment.'
              }
            </p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-1">
                API Key
              </label>
              <div className="flex space-x-3">
                <input
                  id="apiKey"
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your OpenAI API key"
                  className="input flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={testLLMConnection}
                  disabled={isTestingConnection}
                  leftIcon={
                    isTestingConnection ? (
                      <Loader size={16} className="animate-spin" />
                    ) : connectionStatus === 'success' ? (
                      <CheckCircle size={16} />
                    ) : connectionStatus === 'error' ? (
                      <AlertCircle size={16} />
                    ) : null
                  }
                >
                  {isTestingConnection ? 'Testing...' : 'Test Connection'}
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Required for AI-powered contact enrichment and intelligent spreadsheet parsing. Get your API key from{' '}
                <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  OpenAI Platform
                </a>
              </p>
              
              {connectionStatus === 'success' && (
                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md flex items-center text-green-800 text-sm">
                  <CheckCircle size={16} className="mr-2" />
                  LLM connection is working properly. AI features are enabled.
                </div>
              )}
              
              {connectionStatus === 'error' && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md flex items-center text-red-800 text-sm">
                  <AlertCircle size={16} className="mr-2" />
                  Unable to connect to LLM service. AI features are disabled. Please check your API key.
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model
                </label>
                <select className="input w-full" defaultValue="gpt-3.5-turbo">
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Tokens
                </label>
                <input
                  type="number"
                  defaultValue={2000}
                  min={100}
                  max={4000}
                  className="input w-full"
                />
              </div>
            </div>
          </div>
        </div>
        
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