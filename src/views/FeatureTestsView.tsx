import React, { useState } from 'react';
import { Globe, Mail, Search, AlertCircle, CheckCircle, Copy, ExternalLink } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';

interface WebsiteSummaryResult {
  emailAddress: string;
  inferredDomain: string;
  inferredWebsite: string;
  apiResponse: any; // Store the full API response
  error?: string;
  responseTime: number;
  apiStatus: number;
}

const FeatureTestsView: React.FC = () => {
  const [emailAddress, setEmailAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<WebsiteSummaryResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const extractDomainFromEmail = (email: string): string => {
    if (!email || !email.includes('@')) {
      return 'Invalid email format';
    }
    
    const domain = email.split('@')[1];
    return domain || 'Invalid email format';
  };

  const inferWebsiteFromDomain = (domain: string): string => {
    if (domain === 'Invalid email format') {
      return 'Cannot infer website';
    }

    // Handle common email providers
    const commonProviders = [
      'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
      'icloud.com', 'protonmail.com', 'mail.com', 'yandex.com'
    ];

    if (commonProviders.includes(domain.toLowerCase())) {
      return 'Personal email provider - no company website';
    }

    // For business domains, infer the website
    return `https://www.${domain}`;
  };

  const callWebsiteSummaryAPI = async (websiteUrl: string): Promise<{ summary: string; status: number; responseTime: number }> => {
    const API_ENDPOINT = 'https://api.exhibitors.ai/api/v1/website/summarize';
    const startTime = Date.now();

    console.log(`Testing website summary API for: ${websiteUrl}`);

    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: websiteUrl
      })
    });

    const responseTime = Date.now() - startTime;

    console.log('API Response:', {
      status: response.status,
      statusText: response.statusText,
      responseTime: `${responseTime}ms`,
      headers: Object.fromEntries(response.headers.entries())
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`API Error: ${response.status} ${response.statusText}${errorData?.message ? ` - ${errorData.message}` : ''}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(`API returned error: ${data.error}`);
    }


    return {
      summary: data, // Return the full response object
      status: response.status,
      responseTime
    };
  };

  const handleTest = async () => {
    if (!emailAddress.trim()) {
      setError('Please enter an email address');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Step 1: Extract domain from email
      const domain = extractDomainFromEmail(emailAddress.trim());
      console.log('Extracted domain:', domain);

      // Step 2: Infer website from domain
      const website = inferWebsiteFromDomain(domain);
      console.log('Inferred website:', website);

      // Step 3: Check if we can call the API
      if (website === 'Cannot infer website' || website === 'Personal email provider - no company website') {
        setResult({
          emailAddress: emailAddress.trim(),
          inferredDomain: domain,
          inferredWebsite: website,
          apiResponse: { message: 'Cannot generate summary - no valid company website available' },
          responseTime: 0,
          apiStatus: 0
        });
        return;
      }

      // Step 4: Call the website summary API
      const apiResult = await callWebsiteSummaryAPI(website);

      setResult({
        emailAddress: emailAddress.trim(),
        inferredDomain: domain,
        inferredWebsite: website,
        apiResponse: apiResult.summary,
        responseTime: apiResult.responseTime,
        apiStatus: apiResult.status
      });

    } catch (err) {
      console.error('Website summary test failed:', err);
      setError(err.message);
      
      // Still show partial results if we got to domain inference
      const domain = extractDomainFromEmail(emailAddress.trim());
      const website = inferWebsiteFromDomain(domain);
      
      setResult({
        emailAddress: emailAddress.trim(),
        inferredDomain: domain,
        inferredWebsite: website,
        apiResponse: null,
        error: err.message,
        responseTime: 0,
        apiStatus: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const openWebsite = (url: string) => {
    if (url.startsWith('http')) {
      window.open(url, '_blank');
    }
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex items-center mb-6">
          <div className="bg-primary/10 p-3 rounded-full mr-4">
            <Search size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Feature Tests</h1>
            <p className="text-gray-600 mt-1">
              Test website summary functionality and domain inference
            </p>
          </div>
        </div>

        {/* Website Summary Test */}
        <div className="bg-white rounded-lg border shadow-sm p-6 mb-6">
          <h2 className="text-lg font-medium mb-4 flex items-center">
            <Globe size={20} className="text-primary mr-2" />
            Website Summary API Test
          </h2>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="emailAddress" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="flex space-x-3">
                <div className="flex-1 relative">
                  <Mail size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    id="emailAddress"
                    type="email"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="e.g., john.doe@acme.com"
                    className="input w-full pl-10"
                    disabled={isLoading}
                  />
                </div>
                <Button
                  onClick={handleTest}
                  disabled={isLoading || !emailAddress.trim()}
                  leftIcon={isLoading ? <Spinner size="sm" /> : <Search size={16} />}
                >
                  {isLoading ? 'Testing...' : 'Test Summary'}
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Enter an email address to test domain inference and website summarization
              </p>
            </div>

            {/* Error Display */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
                <AlertCircle size={16} className="text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-red-800 mb-1">Test Failed</h3>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            {/* Results Display */}
            {result && (
              <div className="space-y-4">
                {/* Step-by-step Results */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">Processing Steps</h3>
                  
                  <div className="space-y-3">
                    {/* Step 1: Email Input */}
                    <div className="flex items-center justify-between p-3 bg-white rounded border">
                      <div className="flex items-center">
                        <div className="w-6 h-6 bg-green-100 text-green-800 rounded-full flex items-center justify-center text-xs font-medium mr-3">
                          1
                        </div>
                        <div>
                          <div className="text-sm font-medium">Email Address Input</div>
                          <div className="text-xs text-gray-500">Original email provided</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">{result.emailAddress}</code>
                        <button
                          onClick={() => copyToClipboard(result.emailAddress)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Step 2: Domain Extraction */}
                    <div className="flex items-center justify-between p-3 bg-white rounded border">
                      <div className="flex items-center">
                        <div className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-medium mr-3">
                          2
                        </div>
                        <div>
                          <div className="text-sm font-medium">Domain Extraction</div>
                          <div className="text-xs text-gray-500">Extracted from email address</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">{result.inferredDomain}</code>
                        <button
                          onClick={() => copyToClipboard(result.inferredDomain)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Step 3: Website Inference */}
                    <div className="flex items-center justify-between p-3 bg-white rounded border">
                      <div className="flex items-center">
                        <div className="w-6 h-6 bg-purple-100 text-purple-800 rounded-full flex items-center justify-center text-xs font-medium mr-3">
                          3
                        </div>
                        <div>
                          <div className="text-sm font-medium">Website Inference</div>
                          <div className="text-xs text-gray-500">Inferred company website</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">{result.inferredWebsite}</code>
                        <button
                          onClick={() => copyToClipboard(result.inferredWebsite)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Copy size={14} />
                        </button>
                        {result.inferredWebsite.startsWith('http') && (
                          <button
                            onClick={() => openWebsite(result.inferredWebsite)}
                            className="p-1 text-gray-400 hover:text-gray-600"
                          >
                            <ExternalLink size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Step 4: API Call */}
                    <div className="flex items-center justify-between p-3 bg-white rounded border">
                      <div className="flex items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium mr-3 ${
                          result.error ? 'bg-red-100 text-red-800' : result.apiStatus === 200 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          4
                        </div>
                        <div>
                          <div className="text-sm font-medium">API Summary Call</div>
                          <div className="text-xs text-gray-500">
                            {result.error ? 'Failed' : result.apiStatus === 200 ? 'Success' : 'Skipped'}
                            {result.responseTime > 0 && ` • ${result.responseTime}ms`}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {result.error ? (
                          <span className="text-sm text-red-600 font-medium">Error</span>
                        ) : result.apiStatus === 200 ? (
                          <span className="text-sm text-green-600 font-medium">HTTP {result.apiStatus}</span>
                        ) : (
                          <span className="text-sm text-gray-600 font-medium">Skipped</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* API Summary Result */}
                <>
                  {result.apiResponse && !result.error && !result.apiResponse.message && (
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium text-green-900 flex items-center">
                        <CheckCircle size={16} className="mr-2" />
                        Complete API Response
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-green-700">
                          {JSON.stringify(result.apiResponse).length} characters • {result.responseTime}ms
                        </span>
                        <button
                          onClick={() => copyToClipboard(JSON.stringify(result.apiResponse, null, 2))}
                          className="p-1 text-green-600 hover:text-green-800"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                    </div>
                    
                    {/* API Response Breakdown */}
                    <div className="space-y-4">
                      {/* Summary of Response Structure */}
                      <div className="bg-white rounded border p-3">
                        <h4 className="font-medium text-gray-900 mb-2">Response Structure</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                          {Object.keys(result.apiResponse).map((key) => (
                            <div key={key} className="bg-gray-50 rounded p-2">
                              <div className="font-medium text-gray-700">{key}</div>
                              <div className="text-xs text-gray-500">
                                {typeof result.apiResponse[key]} 
                                {Array.isArray(result.apiResponse[key]) && ` (${result.apiResponse[key].length} items)`}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Individual Parameters */}
                      <div className="bg-white rounded border p-3">
                        <h4 className="font-medium text-gray-900 mb-3">All API Parameters</h4>
                        <div className="space-y-3">
                          {Object.entries(result.apiResponse).map(([key, value]) => (
                            <div key={key} className="border-l-4 border-blue-200 pl-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-gray-700">{key}</span>
                                <div className="flex items-center space-x-2">
                                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    {typeof value}
                                    {Array.isArray(value) && ` (${value.length})`}
                                  </span>
                                  <button
                                    onClick={() => copyToClipboard(typeof value === 'string' ? value : JSON.stringify(value, null, 2))}
                                    className="p-1 text-gray-400 hover:text-gray-600"
                                  >
                                    <Copy size={12} />
                                  </button>
                                </div>
                              </div>
                              <div className="bg-gray-50 rounded p-2 max-h-32 overflow-y-auto">
                                <pre className="whitespace-pre-wrap text-xs text-gray-800 font-mono">
                                  {typeof value === 'string' 
                                    ? value 
                                    : JSON.stringify(value, null, 2)
                                  }
                                </pre>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Raw JSON Response */}
                      <div className="bg-white rounded border p-3">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900">Raw JSON Response</h4>
                          <button
                            onClick={() => copyToClipboard(JSON.stringify(result.apiResponse, null, 2))}
                            className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded flex items-center"
                          >
                            <Copy size={12} className="mr-1" />
                            Copy JSON
                          </button>
                        </div>
                        <div className="bg-gray-900 rounded p-3 max-h-64 overflow-y-auto">
                          <pre className="text-green-400 text-xs font-mono">
                            {JSON.stringify(result.apiResponse, null, 2)}
                          </pre>
                        </div>
                      </div>
                    </div>
                  </div>
                  )}
                
                  {/* No API Response Available */}
                  {result.apiResponse && result.apiResponse.message && (
                  <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                    <h3 className="font-medium text-yellow-900 mb-2 flex items-center">
                      <AlertCircle size={16} className="mr-2" />
                      Summary Not Available
                    </h3>
                    <p className="text-sm text-yellow-800">
                      {result.apiResponse.message}
                    </p>
                    </div>
                  )}

                  {/* Error in Result */}
                  {result.error && (
                  <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                    <h3 className="font-medium text-red-900 mb-2 flex items-center">
                      <AlertCircle size={16} className="mr-2" />
                      API Error Details
                    </h3>
                    <div className="bg-white rounded border p-3">
                      <code className="text-sm text-red-800">{result.error}</code>
                    </div>
                  </div>
                  )}

                  {/* No Summary Available */}
                </>
              </div>
            )}
          </div>
        </div>

        {/* API Information */}
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <h3 className="font-medium text-blue-900 mb-2">API Information</h3>
          <div className="text-sm text-blue-800 space-y-1">
            <p><strong>Endpoint:</strong> https://api.exhibitors.ai/api/v1/website/summarize</p>
            <p><strong>Method:</strong> POST</p>
            <p><strong>Expected Input:</strong> {"{ \"url\": \"https://www.example.com\" }"}</p>
            <p><strong>Expected Output:</strong> Complete API response with all available parameters</p>
            <p><strong>Note:</strong> This test will show all parameters returned by the API, including data types and structure</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default FeatureTestsView;