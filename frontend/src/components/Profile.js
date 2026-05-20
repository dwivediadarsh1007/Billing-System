import React, { useState, useEffect } from 'react';
import { User, Building2, Phone, Mail, MapPin, FileText, Camera, Save, Edit2, Check, X, Globe, CreditCard } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const Profile = () => {
  const { user, getUserData, setUserData, updateUserData } = useUser();
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [businessInfo, setBusinessInfo] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    gstin: '',
    pan: '',
    tagline: '',
    website: '',
    bankAccount: '',
    bankIfsc: '',
    bankName: ''
  });
  const [tempBusinessInfo, setTempBusinessInfo] = useState({});

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      const businessData = await getUserData('businessInfo');
      setBusinessInfo(businessData || {
        name: user?.shopName || '',
        address: '',
        phone: user?.phone || '',
        email: user?.email || '',
        gstin: '',
        pan: '',
        tagline: '',
        website: '',
        bankAccount: '',
        bankIfsc: '',
        bankName: ''
      });
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setTempBusinessInfo({ ...businessInfo });
    setEditMode(true);
  };

  const handleCancel = () => {
    setEditMode(false);
    setTempBusinessInfo({});
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      // Update business info
      await setUserData('businessInfo', tempBusinessInfo);
      
      // Update user basic info if changed
      if (tempBusinessInfo.name !== user?.shopName || 
          tempBusinessInfo.phone !== user?.phone || 
          tempBusinessInfo.email !== user?.email) {
        await updateUserData({
          shopName: tempBusinessInfo.name,
          phone: tempBusinessInfo.phone,
          email: tempBusinessInfo.email
        });
      }
      
      setBusinessInfo(tempBusinessInfo);
      setEditMode(false);
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      setSuccessMessage('Failed to update profile. Please try again.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setTempBusinessInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading && !businessInfo.name) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg flex items-center justify-center">
              <User className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>
              <p className="text-gray-600 dark:text-gray-400">Manage your business information</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {editMode ? (
              <>
                <button
                  onClick={handleCancel}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Save</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleEdit}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit2 className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-center space-x-3">
          <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
          <p className="text-green-700 dark:text-green-300 font-medium">{successMessage}</p>
        </div>
      )}

      {/* Basic Information */}
      <div className="card">
        <div className="flex items-center mb-6">
          <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Basic Information</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Business/Shop Name *
            </label>
            {editMode ? (
              <input
                type="text"
                value={tempBusinessInfo.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter your business name"
              />
            ) : (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                {businessInfo.name || 'Not set'}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tagline
            </label>
            {editMode ? (
              <input
                type="text"
                value={tempBusinessInfo.tagline || ''}
                onChange={(e) => handleInputChange('tagline', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter your business tagline"
              />
            ) : (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                {businessInfo.tagline || 'Not set'}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Phone Number *
            </label>
            {editMode ? (
              <input
                type="tel"
                value={tempBusinessInfo.phone || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter phone number"
              />
            ) : (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                {businessInfo.phone || 'Not set'}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email Address *
            </label>
            {editMode ? (
              <input
                type="email"
                value={tempBusinessInfo.email || ''}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter email address"
              />
            ) : (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                {businessInfo.email || 'Not set'}
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Address
            </label>
            {editMode ? (
              <textarea
                value={tempBusinessInfo.address || ''}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
                placeholder="Enter your business address"
              />
            ) : (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                {businessInfo.address || 'Not set'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* GST & Tax Information */}
      <div className="card">
        <div className="flex items-center mb-6">
          <FileText className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">GST & Tax Information</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              GSTIN
            </label>
            {editMode ? (
              <input
                type="text"
                value={tempBusinessInfo.gstin || ''}
                onChange={(e) => handleInputChange('gstin', e.target.value.toUpperCase())}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white uppercase"
                placeholder="Enter GSTIN"
                maxLength={15}
              />
            ) : (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                {businessInfo.gstin || 'Not set'}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              PAN Number
            </label>
            {editMode ? (
              <input
                type="text"
                value={tempBusinessInfo.pan || ''}
                onChange={(e) => handleInputChange('pan', e.target.value.toUpperCase())}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white uppercase"
                placeholder="Enter PAN number"
                maxLength={10}
              />
            ) : (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                {businessInfo.pan || 'Not set'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="card">
        <div className="flex items-center mb-6">
          <Globe className="h-5 w-5 text-purple-600 dark:text-purple-400 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Additional Information</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Website
            </label>
            {editMode ? (
              <input
                type="url"
                value={tempBusinessInfo.website || ''}
                onChange={(e) => handleInputChange('website', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter website URL"
              />
            ) : (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                {businessInfo.website ? (
                  <a href={businessInfo.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {businessInfo.website}
                  </a>
                ) : (
                  'Not set'
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
