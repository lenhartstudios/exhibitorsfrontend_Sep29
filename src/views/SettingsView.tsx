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
  const [userProfile, setUserProfile] = useState('');
  const [userCompanyProfile, setUserCompanyProfile] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const { 
    generationProfiles,
    addGenerationProfile,
    updateGenerationProfile,
    deleteGenerationProfile
  } = useContactStore();
  const selectedProfile = generationProfiles.find(p => p.id === selectedProfileId);
  
  const handleSelectProfile = (profileId: string) => {
    const profile = generationProfiles.find(p => p.id === profileId);
    if (profile) {
      setSelectedProfileId(profileId);
      setProfileName(profile.name);
      setUserProfile(profile.userProfile);
      setUserCompanyProfile(profile.userCompanyProfile);
      setIsEditing(true);
    }
  };
  
  const handleNewProfile = () => {
    setSelectedProfileId('');
    setProfileName('');
    setUserProfile('');
    setUserCompanyProfile('');
    setIsEditing(true);
  };
  
  const handleSave = () => {
    if (!profileName.trim() || !userProfile.trim() || !userCompanyProfile.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    
    if (selectedProfileId) {
      updateGenerationProfile(selectedProfileId, profileName, userProfile, userCompanyProfile);
      toast.success('Generation profile updated successfully');
    } else {
      addGenerationProfile(profileName, userProfile, userCompanyProfile);
      toast.success('Generation profile added successfully');
    }
    
    setIsEditing(false);
    setSelectedProfileId('');
    setProfileName('');
    setUserProfile('');
    setUserCompanyProfile('');
  };
  
  const handleCancel = () => {
    setIsEditing(false);
    setSelectedProfileId('');
    setProfileName('');
    setUserProfile('');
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
                    <label htmlFor="userProfile" className="block text-sm font-medium text-gray-700 mb-1">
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
                  
                  <div>
                    <label htmlFor="userCompanyProfile" className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name and Industry
                    </label>
                    <textarea
                      id="userCompanyProfile"
                      value={userCompanyProfile}
                      onChange={(e) => setUserCompanyProfile(e.target.value)}
                      placeholder="Your company name, primary product or service, and value proposition..."
                      rows={4}
                      className="input w-full"
                    />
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