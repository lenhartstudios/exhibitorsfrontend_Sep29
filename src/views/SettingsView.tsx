import React from 'react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const SettingsView: React.FC = () => {
  const navigate = useNavigate();

  const { 
    userProfile, 
    userCompanyProfile, 
    setUserProfile, 
    setUserCompanyProfile 
  } = useContactStore();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Settings saved successfully');
    navigate('/');
  };
  
  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-6">Settings</h1>
        
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <h2 className="text-lg font-medium mb-2">Email Generation Settings</h2>
          <div className="text-xs text-gray-500 mb-4">
            This information will be used when generating emails to your leads
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="userProfile" className="block text-sm font-medium text-gray-700 mb-1">
                {/* Your Profile */}
                Name and Title
              </label>
              <textarea
                id="userProfile"
                value={userProfile}
                onChange={(e) => setUserProfile(e.target.value)}
                placeholder="Your name and title..."
                rows={4}
                className="input w-full"
              />
              
            </div>
            
            <div className="mb-6">
              <label htmlFor="companyProfile" className="block text-sm font-medium text-gray-700 mb-1">
                Company Name and Industry
              </label>
              <textarea
                id="companyProfile"
                value={userCompanyProfile}
                onChange={(e) => setUserCompanyProfile(e.target.value)}
                placeholder="Your company name, primary product or service, and value proposition..."
                rows={4}
                className="input w-full"
              />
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