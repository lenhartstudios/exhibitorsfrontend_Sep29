import React from 'react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import toast from 'react-hot-toast';

const SettingsView: React.FC = () => {
  const { 
    userProfile, 
    userCompanyProfile, 
    setUserProfile, 
    setUserCompanyProfile 
  } = useContactStore();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Settings saved successfully');
  };
  
  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-6">Settings</h1>
        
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