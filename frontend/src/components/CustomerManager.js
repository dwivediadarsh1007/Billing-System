import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit2, Trash2, Search, Save, X, Phone, MapPin, Mail, Building2, CreditCard } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const CustomerManager = () => {
  const { user, getUserData, updateUserData } = useUser();
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    gstin: ''
  });

  // Load customers and invoices on mount
  useEffect(() => {
    if (user) {
      Promise.all([
        getUserData('customers'),
        getUserData('invoices')
      ]).then(([savedCustomers, savedInvoices]) => {
        setCustomers(Array.isArray(savedCustomers) ? savedCustomers : []);
        setInvoices(Array.isArray(savedInvoices) ? savedInvoices : []);
      }).catch(error => {
        console.error('Error loading data:', error);
        setCustomers([]);
        setInvoices([]);
      });
    }
  }, [user, getUserData]);

  const getCustomerTotal = (customerName) => {
    return invoices
      .filter(inv => inv.customer?.name === customerName)
      .reduce((sum, inv) => {
        const invTotal = inv.items?.reduce((itemSum, item) => itemSum + (item.price * item.quantity * (1 + item.gst / 100)), 0) || 0;
        return sum + invTotal;
      }, 0);
  };

  // Filter customers based on search
  const filteredCustomers = Array.isArray(customers) ? customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (editingCustomer) {
      // Update existing customer
      const updatedCustomer = { ...formData, id: editingCustomer.id };
      try {
        await updateUserData('customers', updatedCustomer, 'update');
        setCustomers(prev => prev.map(customer =>
          customer.id === editingCustomer.id ? updatedCustomer : customer
        ));
      } catch (error) {
        console.error('Error updating customer:', error);
      }
    } else {
      // Add new customer
      const newCustomer = {
        ...formData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      };
      try {
        await updateUserData('customers', newCustomer, 'add');
        setCustomers(prev => [...prev, newCustomer]);
      } catch (error) {
        console.error('Error adding customer:', error);
      }
    }
    
    // Reset form
    setFormData({ 
      name: '', 
      phone: '', 
      address: '', 
      email: '',
      gstin: '',
      pan: '',
      bankName: '',
      accountNumber: '',
      ifscCode: '',
      accountHolderName: ''
    });
    setEditingCustomer(null);
    setShowAddForm(false);
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setFormData({ 
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      gstin: customer.gstin || ''
    });
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (customerId) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await updateUserData('customers', { id: customerId }, 'remove');
        setCustomers(prev => prev.filter(customer => customer.id !== customerId));
      } catch (error) {
        console.error('Error deleting customer:', error);
      }
    }
  };

  const handleCancel = () => {
    setFormData({ 
      name: '', 
      phone: '', 
      address: '', 
      gstin: ''
    });
    setEditingCustomer(null);
    setShowAddForm(false);
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Users className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Customer Management
          </h2>
        </div>
        {!showAddForm && (
          <button
            onClick={() => {
              setShowAddForm(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Customer</span>
          </button>
        )}
        {showAddForm && (
          <button
            onClick={handleCancel}
            className="btn-secondary"
          >
            Back to List
          </button>
        )}
      </div>

      {/* Search Bar */}
      {!showAddForm && (
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>
      )}

      {/* Add/Edit Customer Form */}
      {showAddForm && (
        <div className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">
            {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                <Users className="h-4 w-4 mr-2 text-blue-600" />
                Basic Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="input-field"
                    placeholder="Enter customer name"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="input-field"
                    placeholder="Enter phone number"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Address
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="input-field"
                  placeholder="Enter address"
                  rows="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="input-field"
                  placeholder="Enter email"
                />
              </div>
            </div>

              {/* GST Information */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                <Building2 className="h-4 w-4 mr-2 text-green-600" />
                GST Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    GSTIN *
                  </label>
                  <input
                    type="text"
                    value={formData.gstin}
                    onChange={(e) => handleInputChange('gstin', e.target.value.toUpperCase())}
                    className="input-field"
                    placeholder="Enter GSTIN (15 characters)"
                    maxLength={15}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary flex items-center space-x-2"
              >
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </button>

              <button
                type="submit"
                className="btn-primary flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>{editingCustomer ? 'Update' : 'Save'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customers Table */}
      {!showAddForm && (
        <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Customer Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Phone
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Address
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Total Spent
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  <div className="flex flex-col items-center">
                    <Users className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-lg font-medium">No customers found</p>
                    <p className="text-sm mt-1">Add your first customer to get started</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {customer.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900 dark:text-white">
                      <Phone className="h-4 w-4 mr-2 text-gray-400" />
                      {customer.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-start text-sm text-gray-900 dark:text-white">
                      {customer.address && <MapPin className="h-4 w-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />}
                      <span className="line-clamp-2">{customer.address || '-'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                      rs.{getCustomerTotal(customer.name).toFixed(2)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(customer)}
                        className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
                        title="Edit customer"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(customer.id)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                        title="Delete customer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
};

export default CustomerManager;
