import React, { useState, useEffect } from 'react';
import { Package, Plus, Edit2, Trash2, Search, Save, X, PlusCircle } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const ProductManager = ({ onProductSelect, currency }) => {
  const { user, getUserData, setUserData } = useUser();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    price: '',
    gst: '18',
    description: '',
    category: 'general',
    minQuantity: '1',
    stock: '0'
  });

  // Load user-specific products on mount
  useEffect(() => {
    if (user) {
      getUserData('products').then(savedProducts => {
        if (Array.isArray(savedProducts)) {
          setProducts(savedProducts);
        } else {
          setProducts([]);
        }
      }).catch(error => {
        console.error('Error loading products:', error);
        setProducts([]);
      });
    }
  }, [user, getUserData]);

  // Save products to user-specific storage whenever they change
  useEffect(() => {
    if (user && products.length > 0) {
      setUserData('products', products).catch(error => {
        console.error('Error saving products:', error);
      });
    }
  }, [products, user, setUserData]);

  // Filter products based on search
  const filteredProducts = Array.isArray(products) ? products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingProduct) {
      // Update existing product
      setProducts(prev => prev.map(product =>
        product.id === editingProduct.id
          ? { ...formData, id: editingProduct.id, price: parseFloat(formData.price), minQuantity: parseInt(formData.minQuantity) || 1, stock: parseInt(formData.stock) || 0 }
          : product
      ));
    } else {
      // Add new product
      const newProduct = {
        ...formData,
        id: Date.now(),
        price: parseFloat(formData.price),
        minQuantity: parseInt(formData.minQuantity) || 1,
        stock: parseInt(formData.stock) || 0
      };
      setProducts(prev => [...prev, newProduct]);
    }

    // Reset form
    setFormData({
      name: '',
      code: '',
      price: '',
      gst: '18',
      description: '',
      category: 'general',
      minQuantity: '1',
      stock: '0'
    });
    setShowAddForm(false);
    setEditingProduct(null);
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      code: product.code,
      price: product.price.toString(),
      gst: product.gst.toString(),
      description: product.description || '',
      category: product.category || 'general',
      minQuantity: (product.minQuantity || 1).toString(),
      stock: (product.stock || 0).toString()
    });
    setEditingProduct(product);
    setShowAddForm(true);
  };

  const handleDelete = (productId) => {
    if (confirm('Are you sure you want to delete this product?')) {
      setProducts(prev => prev.filter(product => product.id !== productId));
    }
  };

  const handleUpdateStock = (product) => {
    const quantity = prompt(`Enter quantity to add/remove for ${product.name}:`, '0');
    if (quantity !== null && quantity !== '' && !isNaN(quantity)) {
      const stockChange = parseInt(quantity);
      setProducts(prev => prev.map(p => 
        p.id === product.id 
          ? { ...p, stock: Math.max(0, p.stock + stockChange) }
          : p
      ));
    }
  };

  const handleSelectProduct = (product) => {
    if (onProductSelect) {
      onProductSelect(product);
    }
  };

  const categories = ['general', 'electronics', 'clothing', 'food', 'services', 'hardware', 'software', 'other'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Package className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Shop Inventory Management
          </h2>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn-primary flex items-center space-x-1"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search products by name, code, or category..."
          className="input-field pl-10"
        />
      </div>

      {/* Add/Edit Product Form */}
      {showAddForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h3>
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingProduct(null);
                setFormData({
                  name: '',
                  code: '',
                  price: '',
                  gst: '18',
                  description: '',
                  category: 'general',
                  minQuantity: '1'
                });
              }}
              className="p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="input-field"
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Product Code/SKU
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => handleInputChange('code', e.target.value)}
                  className="input-field"
                  placeholder="Enter product code (e.g., PROD-001)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Price ({currency}) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  className="input-field"
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  GST Rate *
                </label>
                <select
                  value={formData.gst}
                  onChange={(e) => handleInputChange('gst', e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="0">0%</option>
                  <option value="5">5%</option>
                  <option value="12">12%</option>
                  <option value="18">18%</option>
                  <option value="28">28%</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="input-field"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => handleInputChange('stock', e.target.value)}
                  className="input-field"
                  placeholder="0"
                  required
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Current stock available for this product
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Minimum Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.minQuantity}
                  onChange={(e) => handleInputChange('minQuantity', e.target.value)}
                  className="input-field"
                  placeholder="1"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Minimum quantity that must be purchased (e.g., 2 for pairs, 5 for packs)
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="input-field"
                  rows={2}
                  placeholder="Enter product description (optional)"
                />
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                type="submit"
                className="btn-primary flex items-center space-x-1"
              >
                <Save className="h-4 w-4" />
                <span>{editingProduct ? 'Update Product' : 'Add Product'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingProduct(null);
                  setFormData({
                    name: '',
                    code: '',
                    price: '',
                    gst: '18',
                    description: '',
                    category: 'general'
                  });
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products List */}
      <div className="card">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Products ({filteredProducts.length})
          </h3>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-8">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm ? 'No products found matching your search.' : 'No products added yet. Add your first product to get started.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Code
                  </th>
                  <th className="text-left py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Product Name
                  </th>
                  <th className="text-left py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Category
                  </th>
                  <th className="text-right py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Price
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Min Qty
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    GST
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Stock Available
                  </th>
                  <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="py-3 px-2">
                      <span className="text-sm font-mono text-gray-600 dark:text-gray-400">
                        {product.code || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {product.name}
                        </p>
                        {product.description && (
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {product.description}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <span className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
                        {product.category}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right font-medium text-gray-900 dark:text-white">
                      {currency}{product.price.toFixed(2)}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        product.minQuantity > 1 
                          ? 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300' 
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}>
                        {product.minQuantity || 1}
                        {product.minQuantity > 1 && '+'}
                      </span>
                      {product.minQuantity > 1 && (
                        <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                          Min. {product.minQuantity}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className={`px-2 py-1 text-xs font-medium bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded`}>
                        {product.gst}%
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <div className={`text-center font-medium ${
                        (product.stock || 0) === 0 
                          ? 'text-red-600 dark:text-red-400' 
                          : (product.stock || 0) <= 10 
                            ? 'text-yellow-600 dark:text-yellow-400' 
                            : 'text-green-600 dark:text-green-400'
                      }`}>
                        <span className="font-semibold">
                          {product.stock || 0}
                        </span>
                        {(product.stock || 0) === 0 && (
                          <span className="block text-xs mt-1">Out of Stock</span>
                        )}
                        {(product.stock || 0) > 0 && (product.stock || 0) <= 10 && (
                          <span className="block text-xs mt-1">Low Stock</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center justify-center space-x-1">
                        {onProductSelect && (
                          <button
                            onClick={() => handleSelectProduct(product)}
                            className={`p-1 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded ${
                              (product.stock || 0) === 0 ? 'text-gray-400 cursor-not-allowed' : 'text-primary-600'
                            }`}
                            title="Use in Invoice"
                            disabled={(product.stock || 0) === 0}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                          title="Edit Product"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleUpdateStock(product)}
                          className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                          title="Update Stock"
                        >
                          <Package className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductManager;
