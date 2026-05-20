import React, { useState, useEffect } from 'react';
import { Building2, Save, X, Edit2, CreditCard, Upload, Image as ImageIcon } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const BusinessProfile = () => {
  const { user, getUserData, updateUserData } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    address: '',
    gstin: '',
    phone: '',
    email: '',
    bank: {
      bankName: '',
      accountHolderName: '',
      accountNumber: '',
      ifsc: ''
    },
    businessLogo: ''
  });
  const [businessInfo, setBusinessInfo] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Load business info on mount
  useEffect(() => {
    if (user) {
      getUserData('businessInfo').then(info => {
        if (info) {
          setBusinessInfo(info);
          setFormData({
            shopName: info.shopName || info.name || '',
            ownerName: info.ownerName || '',
            address: info.address || '',
            gstin: info.gstin || '',
            phone: info.phone || '',
            email: info.email || '',
            bank: {
              bankName: info.bank?.bankName || '',
              accountHolderName: info.bank?.accountHolderName || '',
              accountNumber: info.bank?.accountNumber || '',
              ifsc: info.bank?.ifsc || ''
            },
            businessLogo: info.businessLogo || ''
          });
        }
      }).catch(error => {
        console.error('Error loading business info:', error);
      });
    }
  }, [user, getUserData]);

  const handleInputChange = (field, value) => {
    if (field.startsWith('bank.')) {
      const bankField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        bank: {
          ...prev.bank,
          [bankField]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const businessPayload = {
        ...formData,
        name: formData.shopName
      };

      await updateUserData('businessInfo', businessPayload, 'update');
      setBusinessInfo(businessPayload);
      setIsEditing(false);
      setMessage('Business profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving business info:', error);
      setMessage('Failed to save business profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check file type
    if (!file.type.startsWith('image/')) {
      setMessage('Please select an image file.');
      return;
    }
    
    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      setMessage('File size must be less than 5MB.');
      return;
    }
    
    setUploading(true);
    setMessage('');
    
    try {
      const response = await updateUserData('businessInfo', { ...formData, businessLogo: file }, 'update');
      if (response.success) {
        setFormData(prev => ({ ...prev, businessLogo: response.logoUrl }));
        setBusinessInfo(prev => ({ ...prev, businessLogo: response.logoUrl }));
        setMessage('Logo uploaded successfully!');
      } else {
        setMessage('Failed to upload logo.');
      }
    } catch (error) {
      console.error('Error uploading logo:', error);
      setMessage('Error uploading logo. Please try again.');
    } finally {
      setUploading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleCancel = () => {
    setFormData({
      shopName: businessInfo.shopName || businessInfo.name || '',
      ownerName: businessInfo.ownerName || '',
      address: businessInfo.address || '',
      gstin: businessInfo.gstin || '',
      phone: businessInfo.phone || '',
      email: businessInfo.email || '',
      bank: {
        bankName: businessInfo.bank?.bankName || '',
        accountHolderName: businessInfo.bank?.accountHolderName || '',
        accountNumber: businessInfo.bank?.accountNumber || '',
        ifsc: businessInfo.bank?.ifsc || ''
      },
      businessLogo: businessInfo.businessLogo || ''
    });
    setIsEditing(false);
    setMessage('');
  };

  const handleEdit = () => {
    setIsEditing(true);
    setMessage('');
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Building2 className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Business Profile
          </h2>
        </div>
        
        {!isEditing && (
          <button
            onClick={handleEdit}
            className="btn-secondary flex items-center space-x-2"
          >
            <Edit2 className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {/* Success/Error Message */}
      {message && (
        <div className={`mb-4 p-3 rounded-lg ${
          message.includes('successfully') 
            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
        }`}>
          {message}
        </div>
      )}

      {/* Business Information */}
      <div className="space-y-6">
        <div>
          <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Building2 className="h-4 w-4 mr-2 text-blue-600" />
            Business Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Shop Name *
              </label>
              <input
                type="text"
                value={formData.shopName}
                onChange={(e) => handleInputChange('shopName', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter your shop name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Owner Name *
              </label>
              <input
                type="text"
                value={formData.ownerName}
                onChange={(e) => handleInputChange('ownerName', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter owner name"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                GSTIN *
              </label>
              <input
                type="text"
                value={formData.gstin}
                onChange={(e) => handleInputChange('gstin', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter GSTIN number"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Business Phone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter business phone number"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Business Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter business email"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Business Address
              </label>
              <textarea
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                rows={2}
                placeholder="Enter complete business address"
              />
            </div>
          </div>
        </div>

        {/* Business Logo - Optional */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <ImageIcon className="h-4 w-4 mr-2 text-purple-600" />
            Business Logo (Optional)
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
              (Upload once, use in all invoices)
            </span>
          </h3>
          
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              {formData.businessLogo ? (
                <div className="flex items-center space-x-4">
                  <img 
                    src={`http://localhost:5000${formData.businessLogo}`} 
                    alt="Business Logo" 
                    className="h-16 w-16 object-contain rounded-lg border border-gray-200"
                  />
                  <div className="flex-1">
                    <p className="text-sm text-green-600 font-medium">Current Logo</p>
                    <p className="text-xs text-gray-500">File: {formData.businessLogo.split('/').pop()}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                  <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">No logo uploaded</p>
                  <p className="text-xs text-gray-400 mt-2">Optional - Your invoices will work perfectly without a logo</p>
                </div>
              )}
            </div>
            
            {isEditing && (
              <div className="flex flex-col space-y-2">
                <label className="btn-secondary cursor-pointer text-center">
                  <Upload className="h-4 w-4 mr-2" />
                  {uploading ? 'Uploading...' : 'Upload Logo (Optional)'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-500">Optional: Your invoices will work perfectly without a logo</p>
              </div>
            )}
          </div>
        </div>

        {/* Bank Details */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <CreditCard className="h-4 w-4 mr-2 text-green-600" />
            Bank Details
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
              (Saved once, used in all invoices)
            </span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Bank Name
              </label>
              <input
                type="text"
                value={formData.bank.bankName}
                onChange={(e) => handleInputChange('bank.bankName', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter bank name (e.g., State Bank of India)"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Account Holder Name
              </label>
              <input
                type="text"
                value={formData.bank.accountHolderName}
                onChange={(e) => handleInputChange('bank.accountHolderName', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter account holder name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Account Number
              </label>
              <input
                type="text"
                value={formData.bank.accountNumber}
                onChange={(e) => handleInputChange('bank.accountNumber', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter bank account number"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                IFSC Code
              </label>
              <input
                type="text"
                value={formData.bank.ifsc}
                onChange={(e) => handleInputChange('bank.ifsc', e.target.value)}
                disabled={!isEditing}
                className="input-field"
                placeholder="Enter IFSC code"
              />
            </div>
            
            <div className="md:col-span-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 p-3 rounded">
                <strong>Important:</strong> These bank details will appear in all your invoices for customer payments. Set them once and use forever.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={handleCancel}
              className="btn-secondary flex items-center space-x-2"
            >
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </button>
            
            <button
              onClick={handleSave}
              disabled={loading}
              className="btn-primary flex items-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessProfile;
