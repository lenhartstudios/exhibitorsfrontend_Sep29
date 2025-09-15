import React from 'react';
import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/ui/Button';
import { useContactStore } from '../store/contactStore';
import toast from 'react-hot-toast';

const SettingsView: React.FC = () => {
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [profileName, setProfileName] = useState('');
  const [userName, setUserName] = useState('');
  const [userJobTitle, setUserJobTitle] = useState('');
  const [companyUrl, setCompanyUrl] = useState('');
  const [userCompanyProfile, setUserCompanyProfile] = useState('');
  const [isScrapingUrl, setIsScrapingUrl] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const { 
    generationProfiles,
    addGenerationProfile,
    updateGenerationProfile,
    deleteGenerationProfile,
    scrapeCompanyFromUrl
  } = useContactStore();
  const selectedProfile = generationProfiles.find(p => p.id === selectedProfileId);
  
  const handleSelectProfile = (profileId: string) => {
    const profile = generationProfiles.find(p => p.id === profileId);
    if (profile) {
      setSelectedProfileId(profileId);
      setProfileName(profile.name);
      setUserName(profile.userName);
      setUserJobTitle(profile.userJobTitle);
      setUserCompanyProfile(profile.userCompanyProfile);
      setCompanyUrl('');
      setIsEditing(true);
    }
  };
  
  const handleNewProfile = () => {
    setSelectedProfileId('');
    setProfileName('');
    setUserName('');
    setUserJobTitle('');
    setCompanyUrl('');
    setUserCompanyProfile('');
    setIsEditing(true);
  };
  
  const handleSave = () => {
    if (!profileName.trim() || !userName.trim() || !userJobTitle.trim() || !userCompanyProfile.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    
    if (selectedProfileId) {
      updateGenerationProfile(selectedProfileId, profileName, userName, userJobTitle, userCompanyProfile);
      toast.success('Generation profile updated successfully');
    } else {
      addGenerationProfile(profileName, userName, userJobTitle, userCompanyProfile);
      toast.success('Generation profile added successfully');
    }
    
    setIsEditing(false);
    setSelectedProfileId('');
    setProfileName('');
    setUserName('');
    setUserJobTitle('');
    setCompanyUrl('');
    setUserCompanyProfile('');
  };
  
  const handleCancel = () => {
    setIsEditing(false);
    setSelectedProfileId('');
    setProfileName('');
    setUserName('');
    setUserJobTitle('');
    setCompanyUrl('');
    setUserCompanyProfile('');
  };
  
  const handleDelete = (profileId: string) => {
    if (generationProfiles.length <= 1) {
      toast.error('Cannot delete the last generation profile');
      return;
    }
    
    if (window.confirm('Are you sure you want to delete this generation profile?')) {
      deleteGenerationProfile(profileId);
      toast.success('Generation profile deleted successfully');
      if (selectedProfileId === profileId) {
        handleCancel();
      }
    }
  };
  
  const handleScrapeUrl = async () => {
    if (!companyUrl.trim()) {
      toast.error('Please enter a company website URL');
      return;
    }
    
    setIsScrapingUrl(true);
    try {
      const description = await scrapeCompanyFromUrl(companyUrl);
      setUserCompanyProfile(description);
      toast.success('Company description generated successfully');
    } catch (error) {
      toast.error(`Failed to analyze website: ${error.message}`);
    } finally {
      setIsScrapingUrl(false);
    }
  };
  
  
  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-6">Settings</h1>
        
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="p-6 border-b">
            <h2 className="text-lg font-medium mb-2">Generation Profiles</h2>
            <div className="text-xs text-gray-500 mb-4">
              Create and manage profiles with your information for email generation
            </div>
          </div>
          
          <div className="flex">
            {/* Profile List */}
            <div className="w-1/3 border-r bg-gray-50">
              <div className="p-4 border-b">
                <Button
                  onClick={handleNewProfile}
                  leftIcon={<Plus size={16} />}
                  className="w-full"
                  size="sm"
                >
                  New Profile
                </Button>
              </div>
              <div className="overflow-y-auto max-h-[calc(90vh-300px)]">
                {generationProfiles.map((profile) => (
                  <div
                    key={profile.id}
                    className={`p-3 border-b cursor-pointer hover:bg-gray-100 ${
                      selectedProfileId === profile.id ? 'bg-primary/10 border-primary' : ''
                    }`}
                    onClick={() => handleSelectProfile(profile.id)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{profile.name}</span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectProfile(profile.id);
                          }}
                          className="p-1 rounded hover:bg-gray-200"
                          title="Edit"
                        >
                          <Edit2 size={12} />
                        </button>
                        {generationProfiles.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(profile.id);
                            }}
                            className="p-1 rounded hover:bg-red-100 text-red-600"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Profile Editor */}
            <div className="flex-1 p-6">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="profileName" className="block text-sm font-medium text-gray-700 mb-1">
                      Profile Name
                    </label>
                    <input
                      id="profileName"
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      placeholder="e.g., Sales Manager Profile"
                      className="input w-full"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="userName" className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      id="userName"
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="e.g., John Smith"
                      className="input w-full"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="userJobTitle" className="block text-sm font-medium text-gray-700 mb-1">
                      Job Title
                    </label>
                    <input
                      id="userJobTitle"
                      type="text"
                      value={userJobTitle}
                      onChange={(e) => setUserJobTitle(e.target.value)}
                      placeholder="e.g., Sales Manager"
                      className="input w-full"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="companyUrl" className="block text-sm font-medium text-gray-700 mb-1">
                      Company Website (Optional)
                    </label>
                    <div className="flex space-x-2">
                      <input
                        id="companyUrl"
                        type="url"
                        value={companyUrl}
                        onChange={(e) => setCompanyUrl(e.target.value)}
                        placeholder="https://www.company.com"
                        className="input flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleScrapeUrl}
                        disabled={!companyUrl.trim() || isScrapingUrl}
                        isLoading={isScrapingUrl}
                      >
                        {isScrapingUrl ? 'Analyzing...' : 'Analyze'}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Enter your company website to automatically generate a description
                    </p>
                  </div>
                  
                  <div>
                    <label htmlFor="userCompanyProfile" className="block text-sm font-medium text-gray-700 mb-1">
                      Company Description
                    </label>
                    <textarea
                      id="userCompanyProfile"
                      value={userCompanyProfile}
                      onChange={(e) => setUserCompanyProfile(e.target.value)}
                      placeholder="Describe your company, what it does, its values, and product/service offerings..."
                      rows={6}
                      className="input w-full"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Include company mission, values, products/services, and target market
                    </p>
                  </div>
                  
                  <div className="flex justify-end space-x-3">
                    <Button variant="outline" onClick={handleCancel}>
                      Cancel
                    </Button>
                    <Button onClick={handleSave}>
                      Save Profile
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <p className="mb-4">Select a profile to edit or create a new one</p>
                    <Button onClick={handleNewProfile}>
                      Create New Profile
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default SettingsView;