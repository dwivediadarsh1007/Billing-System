import React, { useState, useEffect } from 'react';
import { Building2, User, Calendar, FileText } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const InvoiceForm = ({ invoiceData, setInvoiceData, currency }) => {
  const { user, getUserData } = useUser();
  const [customerSuggestions, setCustomerSuggestions] = useState([]);
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);
  const [businessInfo, setBusinessInfo] = useState(null);

  // Auto-load business info from profile
  useEffect(() => {
    if (user) {
      getUserData('businessInfo').then(info => {
        if (info) {
          setBusinessInfo(info);
          // Auto-populate invoice business data
          setInvoiceData(prev => ({
            ...prev,
            business: {
              name: info.name || '',
              address: info.address || '',
              gstin: info.gstin || '',
              phone: info.phone || '',
              email: info.email || '',
              bank: info.bank || {
                bankName: '',
                accountNumber: '',
                ifsc: ''
              }
            }
          }));
        }
      }).catch(error => {
        console.error('Error loading business info:', error);
      });
    }
  }, [user, getUserData, setInvoiceData]);

  // Load saved customers from localStorage
  useEffect(() => {
    const savedCustomers = JSON.parse(localStorage.getItem('savedCustomers') || '[]');
    setCustomerSuggestions(savedCustomers);
  }, []);

  const handleInputChange = (section, field, value) => {
    setInvoiceData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleCustomerNameChange = (value) => {
    handleInputChange('customer', 'name', value);
    
    // Show suggestions if there's input
    if (value.length > 0) {
      const filtered = customerSuggestions.filter(customer => 
        customer.name.toLowerCase().includes(value.toLowerCase())
      );
      setShowCustomerSuggestions(filtered.length > 0);
    } else {
      setShowCustomerSuggestions(false);
    }
  };

  const selectCustomer = (customer) => {
    handleInputChange('customer', 'name', customer.name);
    handleInputChange('customer', 'phone', customer.phone);
    handleInputChange('customer', 'address', customer.address);
    setShowCustomerSuggestions(false);
  };

  const saveCurrentCustomer = () => {
    const { customer } = invoiceData;
    if (customer.name && customer.phone) {
      const savedCustomers = JSON.parse(localStorage.getItem('savedCustomers') || '[]');
      const existingIndex = savedCustome?findIndex(c => c.phone === customer.phone);
      
      if (existingIndex >= 0) {
        savedCustomers[existingIndex] = customer;
      } else {
        savedCustome?push(customer);
      }
      
      localStorage.setItem('savedCustomers', JSON.stringify(savedCustomers));
      setCustomerSuggestions(savedCustomers);
    }
  };

  return (
    <div className="card">
      <div className="flex items-center space-x-2 mb-6">
        <FileText className="h-5 w-5 text-primary-600" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Invoice Details
        </h2>
      </div>

      <div className="space-y-6">
        {/* Business Details - Auto-loaded from Profile */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <Building2 className="h-4 w-4 text-gray-500" />
            <h3 className="font-medium text-gray-900 dark:text-white">
              Business Information (From Profile)
            </h3>
            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
              Auto-loaded
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Business Name
              </label>
              <input
                type="text"
                value={invoiceData.business.name}
                readOnly
                className="input-field bg-gray-50 border-gray-200"
                placeholder="Business name from profile"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                GSTIN
              </label>
              <input
                type="text"
                value={invoiceData.business.gstin}
                readOnly
                className="input-field bg-gray-50 border-gray-200"
                placeholder="GSTIN from profile"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Business Phone
              </label>
              <input
                type="tel"
                value={invoiceData.business.phone}
                readOnly
                className="input-field bg-gray-50 border-gray-200"
                placeholder="Phone from profile"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Business Email
              </label>
              <input
                type="email"
                value={invoiceData.business.email}
                readOnly
                className="input-field bg-gray-50 border-gray-200"
                placeholder="Email from profile"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Business Address
              </label>
              <textarea
                value={invoiceData.business.address}
                readOnly
                className="input-field bg-gray-50 border-gray-200"
                rows={2}
                placeholder="Address from profile"
              />
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
            <p className="text-xs text-blue-600 dark:text-blue-300">
              <strong>Business details are automatically loaded from your Business Profile.</strong> 
              To update these details, go to Business Profile in the sidebar.
            </p>
          </div>
        </div>

        {/* Customer Details */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-gray-500" />
              <h3 className="font-medium text-gray-900 dark:text-white">
                Customer Information
              </h3>
            </div>
            <button
              onClick={saveCurrentCustomer}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Save Customer
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Customer Name
              </label>
              <input
                type="text"
                value={invoiceData.customer.name}
                onChange={(e) => handleCustomerNameChange(e.target.value)}
                className="input-field"
                placeholder="Enter customer name"
              />
              
              {/* Customer Suggestions Dropdown */}
              {showCustomerSuggestions && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {customerSuggestions.map((customer, index) => (
                    <button
                      key={index}
                      onClick={() => selectCustomer(customer)}
                      className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
                    >
                      <div className="font-medium text-gray-900 dark:text-white">
                        {customer.name}
                      </div>
                      <div className="text-gray-500 dark:text-gray-400">
                        {customer.phone} • {customer.address}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={invoiceData.customer.phone}
                onChange={(e) => handleInputChange('customer', 'phone', e.target.value)}
                className="input-field"
                placeholder="Enter phone number"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Customer Address
              </label>
              <textarea
                value={invoiceData.customer.address}
                onChange={(e) => handleInputChange('customer', 'address', e.target.value)}
                className="input-field"
                rows={2}
                placeholder="Enter customer address"
              />
            </div>
          </div>
        </div>

        {/* Invoice Details */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="h-4 w-4 text-gray-500" />
            <h3 className="font-medium text-gray-900 dark:text-white">
              Invoice Information
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Invoice Number
              </label>
              <input
                type="text"
                value={invoiceData.invoice.number}
                onChange={(e) => handleInputChange('invoice', 'number', e.target.value)}
                className="input-field"
                placeholder="INV-001"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Invoice Date
              </label>
              <input
                type="date"
                value={invoiceData.invoice.date}
                onChange={(e) => handleInputChange('invoice', 'date', e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceForm;
