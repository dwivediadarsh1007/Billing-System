import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, X, Save, Printer, FileText, User, Package, DollarSign, Percent, Copy } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import ProductSearchDropdown from './ProductSearchDropdown';
import InvoicePreview from './InvoicePreview';
import { inventoryManager } from '../utils/inventoryManager';

// Customer Search Component
const CustomerSearchDropdown = ({ selectedCustomer, onCustomerSelect, customers }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const safeText = (value) => String(value ?? '').trim();
  const search = safeText(searchTerm).toLowerCase();

  // Filter customers based on search
  const filteredCustomers = customers.filter(customer =>
    safeText(customer.name).toLowerCase().includes(search) ||
    safeText(customer.phone).toLowerCase().includes(search) ||
    safeText(customer.email).toLowerCase().includes(search)
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCustomerSelect = (customer) => {
    onCustomerSelect(customer);
    setSearchTerm('');
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search existing customers by name, phone, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setIsOpen(true)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
        />
      </div>

      {isOpen && searchTerm && (
        <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-64 overflow-y-auto">
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map((customer) => (
              <div
                key={customer.id}
                onClick={() => handleCustomerSelect(customer)}
                className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-b-0"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {customer.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {customer.phone && `ðŸ“± ${customer.phone}`}
                      {customer.email && ` â€¢ âœ‰ï¸ ${customer.email}`}
                    </div>
                    {customer.gstin && (
                      <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                        GSTIN: {customer.gstin}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
              <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No customers found</p>
              <p className="text-sm mt-1">Try different search terms</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const SmartInvoiceForm = ({ invoiceData, setInvoiceData, currency: propCurrency, businessLogo, businessInfo, onDuplicateInvoice }) => {
  const currency = propCurrency === '?' || !propCurrency ? '₹' : propCurrency;
  const { user, getUserData, setUserData, updateUserData } = useUser();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');
  const [showProductResults, setShowProductResults] = useState(false);
  const [showCustomerResults, setShowCustomerResults] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [localBusinessInfo, setLocalBusinessInfo] = useState(businessInfo);
  
  const productSearchRef = useRef(null);
  const customerSearchRef = useRef(null);
  const safeText = (value) => String(value ?? '').trim();

  // Load products and customers on component mount
  useEffect(() => {
    loadInitialData();
  }, []);

  // Remove rs.0 products from invoice on mount
  useEffect(() => {
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.price > 0)
    }));
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [productsData, customersData, invoicesData, businessData] = await Promise.all([
        getUserData('products'),
        getUserData('customers'),
        getUserData('invoices'),
        getUserData('businessInfo')
      ]);
      setProducts(productsData || []);
      setCustomers(customersData || []);
      // Get last 5 invoices for quick duplication
      setRecentInvoices((invoicesData || []).slice(-5).reverse());
      
      // Update businessInfo prop if not provided
      if (businessData) {
        setLocalBusinessInfo(businessData);
        console.log('Business data loaded and set:', businessData);
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter products based on search
  const filteredProducts = products.filter(product => {
    const search = safeText(productSearchTerm).toLowerCase();
    return (
      safeText(product.name).toLowerCase().includes(search) ||
      safeText(product.code).toLowerCase().includes(search)
    );
  });

  // Filter customers based on search
  const filteredCustomers = customers.filter(customer => {
    const search = safeText(customerSearchTerm).toLowerCase();
    return (
      safeText(customer.name).toLowerCase().includes(search) ||
      safeText(customer.phone).toLowerCase().includes(search) ||
      safeText(customer.email).toLowerCase().includes(search)
    );
  });

  // Handle product selection
  const handleProductSelect = (product) => {
    // Don't add products with rs.0 price (these are placeholder products)
    if (product.price <= 0) {
      setSuccessMessage('Please add products with valid prices first!');
      setTimeout(() => setSuccessMessage(''), 3000);
      return;
    }

    // Check if product already exists in invoice
    const existingItemIndex = invoiceData.items.findIndex(item => item.id === product.id);
    
    if (existingItemIndex !== -1) {
      // Product exists - increase quantity instead of adding new row
      setInvoiceData(prev => ({
        ...prev,
        items: prev.items.map((item, index) =>
          index === existingItemIndex
            ? { 
                ...item, 
                quantity: item.quantity + 1,
                total: (item.price * (1 + item.gst / 100)) * (item.quantity + 1)
              }
            : item
        )
      }));
      
      console.log(`ðŸ”„ Increased quantity for ${product.name} from ${invoiceData.items[existingItemIndex].quantity} to ${invoiceData.items[existingItemIndex].quantity + 1}`);
    } else {
      // Add new product
      const newItem = {
        id: product.id,
        name: safeText(product.name),
        code: safeText(product.code),
        price: Number(product.price) || 0,
        gst: Number(product.gst) || 0,
        quantity: 1,
        total: product.price * (1 + product.gst / 100)
      };

      setInvoiceData(prev => ({
        ...prev,
        items: [...prev.items, newItem]
      }));
      
      console.log(`âž• Added new product: ${product.name} (Qty: 1)`);
    }

    // Clear search
    setProductSearchTerm('');
    setShowProductResults(false);
  };

  // Handle adding new product
  const handleAddNewProduct = (productName) => {
    // Don't add rs.0 products to invoice - redirect to Products page instead
    setSuccessMessage(`Please add "${productName}" in the Products tab with a valid price first!`);
    setTimeout(() => setSuccessMessage(''), 5000);
    
    // Optional: Switch to Products tab (uncomment if you want this behavior)
    // setActiveTab('products');
  };

  // Handle saving customer
  const handleSaveCustomer = async () => {
    const customerData = {
      ...invoiceData?.customer,
      id: Date.now()
    };
    
    try {
      await setUserData('customers', [customerData]);
      setSuccessMessage('Customer saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error saving customer:', error);
      setSuccessMessage('Failed to save customer. Please try again.');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  // Handle customer selection
  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setInvoiceData(prev => ({ ...prev, customer }));

    const detailsCount = [
      customer.phone && 'Phone',
      customer.email && 'Email', 
      customer.address && 'Address',
      customer.gstin && 'GSTIN',
      customer.pan && 'PAN'
    ].filter(Boolean).length;
    
    setSuccessMessage(`Customer "${customer.name}" selected! ${detailsCount} details filled automatically.`);
    setTimeout(() => setSuccessMessage(''), 3000);

    // Clear search
    setCustomerSearchTerm('');
    setShowCustomerResults(false);
  };

  // Handle new customer addition
  const handleNewCustomer = () => {
    const customerName = customerSearchTerm.trim();
    if (!customerName) return;

    const newCustomer = {
      name: customerName,
      phone: '',
      address: '',
      email: ''
    };

    setSelectedCustomer(newCustomer);
    setInvoiceData(prev => ({
      ...prev,
      customer: newCustomer
    }));

    setCustomerSearchTerm('');
    setShowCustomerResults(false);
  };

  // Update item quantity
  const updateItemQuantity = (itemId, quantity) => {
    setInvoiceData(prev => {
      const updatedItems = prev.items.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            quantity: parseInt(quantity) || 0,
            total: (item.price * (1 + item.gst / 100)) * (parseInt(quantity) || 0)
          };
        }
        return item;
      });

      return {
        ...prev,
        items: updatedItems
      };
    });
  };

  // Update item price
  const updateItemPrice = (itemId, price) => {
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          const newPrice = Math.max(0, parseFloat(price) || 0);
          const newTotal = (newPrice * item.quantity) * (1 + item.gst / 100);
          return { ...item, price: newPrice, total: newTotal };
        }
        return item;
      })
    }));
  };

  // Remove item
  const removeItem = (itemId) => {
    setInvoiceData(prev => ({
      ...prev,
      items: (prev.items || []).filter(item => item.id !== itemId)
    }));
  };

  // Calculate totals
  const calculateTotals = () => {
    if (!invoiceData || !invoiceData.items) {
      return { subtotal: 0, totalGST: 0, discountAmount: 0, total: 0 };
    }
    
    const subtotal = invoiceData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalGST = invoiceData.items.reduce((sum, item) => sum + (item.price * item.quantity * item.gst / 100), 0);
    const discountAmount = invoiceData.discount?.type === 'percentage' 
      ? subtotal * ((invoiceData.discount?.value || 0) / 100)
      : invoiceData.discount?.value || 0;
    const total = subtotal + totalGST - discountAmount;

    return { subtotal, totalGST, discountAmount, total };
  };

  const { subtotal, totalGST, discountAmount, total } = calculateTotals();

  // Handle invoice duplication
  const handleDuplicateInvoice = (invoice) => {
    const duplicatedData = {
      ...invoiceData,
      customer: {
        name: invoice.customer?.name || '',
        phone: invoice.customer?.phone || '',
        address: invoice.customer?.address || '',
        email: invoice.customer?.email || '',
        gstin: invoice.customer?.gstin || '',
        pan: invoice.customer?.pan || ''
      },
      items: invoice.items ? invoice.items.map(item => ({
        ...item,
        id: Date.now() + Math.random() // Generate new IDs for items
      })) : [],
      discount: invoice.discount || { type: 'percentage', value: 0 }
    };

    setInvoiceData(duplicatedData);
    setShowRecentInvoices(false);
    showSuccess('Invoice duplicated successfully!');
  };

  // Validation functions
  const validateInvoice = () => {
    const newErrors = {};
    
    if (!invoiceData.customer?.name?.trim()) {
      newErrors.customer = 'Customer name is required';
    }
    
    if (!invoiceData.customer?.gstin?.trim()) {
      newErrors.gstin = 'Customer GSTIN is required';
    } else if (invoiceData.customer.gstin.length < 15) {
      newErrors.gstin = 'GSTIN must be 15 characters';
    }
    
    if (!invoiceData.items || invoiceData.items.length === 0) {
      newErrors.items = 'At least one item is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const clearErrors = () => {
    setErrors({});
  };

  // Handle save invoice
  const handleSaveInvoice = async () => {
    if (!validateInvoice()) {
      return;
    }

    setLoading(true);
    clearErrors();
    
    try {
      // Check stock availability using inventory manager
      const stockCheck = inventoryManager.checkStockAvailability(products, invoiceData.items || []);
      
      if (!stockCheck.canFulfillOrder) {
        const errorMessages = stockCheck.issues.map(issue => 
          `Not enough stock for ${issue.productName}. Available: ${issue.availableStock}, Requested: ${issue.requestedQuantity}`
        );
        setErrors({ submit: errorMessages.join('; ') });
        return;
      }

      const invoiceToSave = {
        ...invoiceData,
        id: Date.now(),
        date: new Date().toISOString(),
        userId: user.id
      };

      await setUserData('invoices', [invoiceToSave]);
      await loadInitialData();
      showSuccess('Invoice saved successfully! Stock updated.');
      
      // Reset form
      setInvoiceData(prev => ({
        ...prev,
        customer: { 
          name: '', 
          phone: '', 
          email: '',
          gstin: '',
          pan: ''
        },
        items: [
          {
            id: Date.now(),
            name: '',
            quantity: 1,
            price: 0,
            gst: 18,
            total: 0
          }
        ],
        discount: { type: 'percentage', value: 0 },
        paymentMode: 'Cash'
      }));
      setSelectedCustomer(null);
      clearErrors();
    } catch (error) {
      console.error('Error saving invoice:', error);
      setErrors({ submit: 'Failed to save invoice. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  // Handle generate/print invoice
  const handleGenerateInvoice = () => {
    if (!validateInvoice()) {
      return;
    }
    
    // Here you would generate the invoice PDF or open print dialog
    showSuccess('Invoice generated successfully!');
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Success/Error Messages */}
      {successMessage && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <p className="text-green-700 dark:text-green-300 font-medium">{successMessage}</p>
        </div>
      )}
      
      {errors.submit && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-center space-x-3">
          <div className="flex-shrink-0">
            <X className="h-5 w-5 text-red-500" />
          </div>
          <p className="text-red-700 dark:text-red-300 font-medium">{errors.submit}</p>
        </div>
      )}

      {/* Quick Actions - Duplicate Recent Invoice */}
      {recentInvoices.length > 0 && (
        <div className="card">
          <div className="flex items-center mb-4">
            <Copy className="h-5 w-5 text-orange-600 dark:text-orange-400 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h3>
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowRecentInvoices(!showRecentInvoices)}
              className="w-full flex items-center justify-between px-4 py-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
            >
              <span className="text-orange-700 dark:text-orange-300 font-medium">
                ðŸ“‹ Duplicate Recent Invoice
              </span>
              <span className="text-sm text-orange-600 dark:text-orange-400">
                {recentInvoices.length} available
              </span>
            </button>

            {showRecentInvoices && (
              <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                {recentInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    onClick={() => handleDuplicateInvoice(invoice)}
                    className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {invoice.customer?.name || 'No Customer'}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {invoice.items?.length || 0} items â€¢ {invoice.invoice?.date || 'No date'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600 dark:text-green-400">
                          {currency}{(invoice.total || 0).toFixed(2)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Click to duplicate
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Customer Details */}
      <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border ${errors.customer ? 'border-red-300 dark:border-red-600' : 'border-gray-200 dark:border-gray-700'} p-6`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <User className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Customer Details</h3>
          </div>
        </div>

        {/* Customer Search Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Search Existing Customer
            </label>
            <button
              onClick={() => {
                setSelectedCustomer(null);
                setInvoiceData(prev => ({
                  ...prev,
                  customer: { 
                    name: '', 
                    phone: '', 
                    email: '',
                    gstin: '',
                    pan: ''
                  }
                }));
              }}
              className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Clear Selection
            </button>
          </div>
          
          <CustomerSearchDropdown
            selectedCustomer={selectedCustomer}
            onCustomerSelect={handleSelectCustomer}
            customers={customers}
          />
          
          {selectedCustomer && (
            <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <span className="text-sm text-green-700 dark:text-green-300">
                    Selected: {selectedCustomer.name}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setSelectedCustomer(null);
                    setInvoiceData(prev => ({
                      ...prev,
                      customer: { 
                        name: '', 
                        phone: '', 
                        address: '', 
                        email: '',
                        gstin: '',
                        pan: ''
                      }
                    }));
                  }}
                  className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Manual Entry Section */}
        <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
          <div className="flex items-center mb-4">
            <div className="w-5 h-5 bg-blue-100 dark:bg-blue-900/20 rounded flex items-center justify-center mr-2">
              <span className="text-blue-600 dark:text-blue-400 text-xs">âœï¸</span>
            </div>
            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
              Or Enter Customer Details Manually
            </h4>
          </div>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Customer Name *
              </label>
              <input
                type="text"
                placeholder="Enter customer name"
                value={invoiceData?.customer?.name || ''}
                onChange={(e) => setInvoiceData(prev => ({
                  ...prev,
                  customer: { ...prev.customer, name: e.target.value }
                }))}
                className="input-field"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={invoiceData?.customer?.phone || ''}
                onChange={(e) => setInvoiceData(prev => ({
                  ...prev,
                  customer: { ...prev.customer, phone: e.target.value }
                }))}
                className="input-field"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter email address"
                value={invoiceData?.customer?.email || ''}
                onChange={(e) => setInvoiceData(prev => ({
                  ...prev,
                  customer: { ...prev.customer, email: e.target.value }
                }))}
                className="input-field"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Customer GSTIN *
              </label>
              <input
                type="text"
                placeholder="Enter customer GSTIN (Required)"
                value={invoiceData?.customer?.gstin || ''}
                onChange={(e) => setInvoiceData(prev => ({
                  ...prev,
                  customer: { ...prev.customer, gstin: e.target.value }
                }))}
                className={`w-full px-4 py-3 border ${errors.gstin ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white uppercase`}
                maxLength={15}
                required
              />
              {errors.gstin && (
                <span className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.gstin}</span>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Customer PAN (Optional)
              </label>
              <input
                type="text"
                placeholder="Enter customer PAN"
                value={invoiceData?.customer?.pan || ''}
                onChange={(e) => setInvoiceData(prev => ({
                  ...prev,
                  customer: { ...prev.customer, pan: e.target.value }
                }))}
                className="input-field uppercase"
                maxLength={10}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Address
              </label>
              <textarea
                placeholder="Enter customer address"
                rows={2}
                value={invoiceData?.customer?.address || ''}
                onChange={(e) => setInvoiceData(prev => ({
                  ...prev,
                  customer: { ...prev.customer, address: e.target.value }
                }))}
                className="input-field resize-none"
              />
            </div>
          </div>
          
          {/* Save Customer Option */}
          {invoiceData?.customer?.name && (
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm text-blue-700 dark:text-blue-300">
                  Save this customer for future invoices?
                </span>
              </div>
              <button
                onClick={handleSaveCustomer}
                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
              >
                Save Customer
              </button>
            </div>
          )}
        </div>
        </div>
        
        {errors.customer && (
          <span className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.customer}</span>
        )}
      </div>

      {/* Product Selection */}
      <div className="card">
        <div className="flex items-center mb-4">
          <Package className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Products</h3>
        </div>

        <div className="space-y-4">
          <ProductSearchDropdown
            selectedProduct={null}
            onProductSelect={handleProductSelect}
            products={products}
            placeholder="Search product by name or code..."
          />
          
          {/* Stock Info */}
          {showProductResults && productSearchTerm && (
            <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center space-x-2">
                <Package className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm text-blue-700 dark:text-blue-300">
                  ðŸ’¡ Stock visible in search results - quantity shown next to each product
                </span>
              </div>
            </div>
          )}
          
          {showProductResults && productSearchTerm && (
            <div className="text-sm text-gray-500 dark:text-gray-400">
              ðŸ’¡ Tip: Start typing to search products or add new ones
            </div>
          )}
        </div>
      </div>

      {/* Invoice Items */}
      <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border ${errors.items ? 'border-red-300 dark:border-red-600' : 'border-gray-200 dark:border-gray-700'} p-6`}>
        <div className="flex items-center mb-4">
          <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Invoice Items</h3>
          <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
            {invoiceData?.items?.length || 0} items
          </span>
          {errors.items && (
            <span className="ml-4 text-sm text-red-600 dark:text-red-400">{errors.items}</span>
          )}
        </div>

        {!invoiceData?.items || invoiceData.items.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No items added yet. Search and add products above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {invoiceData.items.map((item) => {
                const product = products.find(p => p.id === item.id);
                const availableStock = product ? (product.stock || 0) : 0;
                const isOverQuantity = item.quantity > availableStock;
                
                return (
                  <div key={item.id} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-medium text-gray-900 dark:text-white">{item.name}</div>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                          availableStock === 0 ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' :
                          availableStock <= 10 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                          'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                        }`}>
                          Stock: {availableStock}
                        </div>
                      </div>
                      {item.code && (
                        <div className="text-xs text-gray-500 dark:text-gray-400">Code: {item.code}</div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center border rounded dark:bg-gray-600">
                        <button
                          onClick={() => updateItemQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="px-2 py-1 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItemQuantity(item.id, e.target.value)}
                          className={`w-16 px-2 py-1 text-center border-0 dark:bg-gray-600 dark:text-white ${
                            isOverQuantity ? 'text-red-300' : 'text-gray-300'
                          }`}
                          min="1"
                          max={availableStock}
                        />
                        <button
                          onClick={() => updateItemQuantity(item.id, Math.min(availableStock, item.quantity + 1))}
                          className="px-2 py-1 text-green-500 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                          disabled={item.quantity >= availableStock}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    
                    <div className="w-16 text-right">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                        title="Remove item"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="card">
        <div className="flex items-center mb-4">
          <DollarSign className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Invoice Summary</h3>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
            <span className="font-medium text-gray-900 dark:text-white">{currency}{subtotal.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Total GST:</span>
            <span className="font-medium text-gray-900 dark:text-white">{currency}{totalGST.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Discount:</span>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={invoiceData?.discount?.value || 0}
                onChange={(e) => setInvoiceData(prev => ({
                  ...prev,
                  discount: { ...prev.discount, value: parseFloat(e.target.value) || 0 }
                }))}
                className="w-20 px-2 py-1 text-right border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-600 dark:text-white"
                min="0"
                step="0.01"
              />
              <select
                value={invoiceData?.discount?.type || 'percentage'}
                onChange={(e) => setInvoiceData(prev => ({
                  ...prev,
                  discount: { ...prev.discount, type: e.target.value }
                }))}
                className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-600 dark:text-white"
              >
                <option value="fixed">{currency}</option>
                <option value="percentage">%</option>
              </select>
              <span className="text-gray-600 dark:text-gray-400">({currency}{discountAmount.toFixed(2)})</span>
            </div>
          </div>
          
          {/* Payment Mode Selector */}
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400 font-medium">Payment Mode:</span>
            <select
              value={invoiceData?.paymentMode || 'Cash'}
              onChange={(e) => setInvoiceData(prev => ({ ...prev, paymentMode: e.target.value }))}
              className="px-3 py-2 border border-blue-300 dark:border-blue-600 rounded-lg dark:bg-gray-700 dark:text-white text-sm font-semibold bg-blue-50 text-blue-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Cash">💵 Cash</option>
              <option value="Online Transfer">🏦 Online Transfer</option>
              <option value="UPI">📱 UPI</option>
              <option value="Debit Card">💳 Debit Card</option>
              <option value="Credit Card">💳 Credit Card</option>
              <option value="Cheque">📝 Cheque</option>
              <option value="Credit (Due)">⏳ Credit (Due)</option>
            </select>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-900 dark:text-white">Total Amount:</span>
              <span className="text-lg font-bold text-green-600 dark:text-green-400">
                {currency}{total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-4">
        <button
          onClick={handleSaveInvoice}
          disabled={loading}
          className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 transition-colors duration-200"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              <span>Save Invoice</span>
            </>
          )}
        </button>
        
        <button
          onClick={handleGenerateInvoice}
          disabled={loading}
          className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 transition-colors duration-200"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Printer className="h-5 w-5" />
              <span>Generate & Print</span>
            </>
          )}
        </button>
      </div>

      {/* Invoice Preview */}
      <InvoicePreview
        invoiceData={invoiceData}
        businessInfo={localBusinessInfo || businessInfo}
        currency={currency}
        businessLogo={businessLogo}
        user={user}
      />
    </div>
  );
};

export default SmartInvoiceForm;
