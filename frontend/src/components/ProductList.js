import React, { useState, useEffect } from 'react';
import { Package, Plus, Minus, Edit2, Trash2, Search, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const ProductList = ({ onProductSelect, currency }) => {
  const { user, getUserData, setUserData } = useUser();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [stockModal, setStockModal] = useState(null);

  useEffect(() => {
    if (user) {
      loadProducts();
    }
  }, [user]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await getUserData('products') || [];
      setProducts(productsData);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.code && product.code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStockStatus = (stock) => {
    if (stock === 0) return { color: 'red', text: 'Out of Stock', icon: AlertCircle };
    if (stock <= 10) return { color: 'yellow', text: 'Low Stock', icon: TrendingDown };
    return { color: 'green', text: 'In Stock', icon: TrendingUp };
  };

  const handleQuickStockUpdate = async (product, action) => {
    const quantity = prompt(
      `${action === 'add' ? 'Add stock to' : 'Reduce stock from'} ${product.name}:`,
      '0'
    );
    
    if (quantity !== null && quantity !== '' && !isNaN(quantity)) {
      const change = parseInt(quantity) * (action === 'add' ? 1 : -1);
      const newStock = Math.max(0, (product.stock || 0) + change);
      
      // Update product
      const updatedProducts = products.map(p => 
        p.id === product.id ? { ...p, stock: newStock } : p
      );
      setProducts(updatedProducts);
      
      // Save to backend
      await setUserData('products', updatedProducts);
      
      // Add to stock history
      const stockEntry = {
        id: Date.now().toString(),
        productId: product.id,
        productName: product.name,
        type: action === 'add' ? 'addition' : 'reduction',
        quantity: Math.abs(change),
        previousStock: product.stock || 0,
        newStock: newStock,
        reason: `${action === 'add' ? 'Quick stock addition' : 'Quick stock reduction'}: ${Math.abs(change)} units`,
        userId: user.id,
        timestamp: new Date().toISOString()
      };
      
      const currentHistory = await getUserData('stockHistory') || [];
      await setUserData('stockHistory', [...currentHistory, stockEntry]);
    }
  };

  const handleEdit = (product) => {
    // Navigate to edit product page or open modal
    console.log('Edit product:', product);
  };

  const handleDelete = async (productId) => {
    if (confirm('Are you sure you want to delete this product?')) {
      const updatedProducts = products.filter(product => product.id !== productId);
      setProducts(updatedProducts);
      await setUserData('products', updatedProducts);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Package className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Product Inventory
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            ({filteredProducts.length} items)
          </span>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white w-64"
            />
          </div>
          
          <button
            onClick={() => window.location.href = '#add-product'}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="ml-4 text-gray-500 dark:text-gray-400">Loading products...</p>
        </div>
      ) : (
        <>
          {/* Empty State */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {searchTerm ? 'No products found' : 'No products yet'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {searchTerm ? 'Try adjusting your search terms' : 'Add your first product to get started'}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => window.location.href = '#add-product'}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Product
                </button>
              )}
            </div>
          ) : (
            /* Products Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const stockStatus = getStockStatus(product.stock || 0);
                const stockValue = (product.stock || 0) * (product.price || 0);
                
                return (
                  <div key={product.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 border border-gray-200 dark:border-gray-700">
                    {/* Product Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                            {product.name}
                          </h3>
                          {product.code && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              SKU: {product.code}
                            </p>
                          )}
                        </div>
                        
                        {/* Stock Status Badge */}
                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 text-xs font-medium rounded-full flex items-center space-x-1 ${
                            stockStatus.color === 'green' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                            stockStatus.color === 'yellow' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                            'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                          }`}>
                            <stockStatus.icon className="w-3 h-3" />
                            <span>{stockStatus.text}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Product Details */}
                    <div className="p-4">
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Price</p>
                          <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {currency}{(product.price || 0).toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Stock Available</p>
                          <div className="flex items-center space-x-2">
                            <span className={`text-2xl font-bold ${
                              stockStatus.color === 'green' ? 'text-green-600 dark:text-green-400' :
                              stockStatus.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-400' :
                              'text-red-600 dark:text-red-400'
                            }`}>
                              {product.stock || 0}
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">units</span>
                          </div>
                        </div>
                      </div>

                      {/* Stock Value */}
                      <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Total Stock Value</p>
                          <p className="text-lg font-bold text-gray-900 dark:text-white">
                            {currency}{stockValue.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* Quick Stock Actions */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleQuickStockUpdate(product, 'add')}
                          className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-1"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add Stock</span>
                        </button>
                        
                        <button
                          onClick={() => handleQuickStockUpdate(product, 'reduce')}
                          className="bg-orange-600 text-white px-3 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center space-x-1"
                        >
                          <Minus className="h-4 w-4" />
                          <span>Reduce Stock</span>
                        </button>
                      </div>

                      {/* Product Actions */}
                      <div className="flex items-center space-x-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => onProductSelect && onProductSelect(product)}
                          className={`flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1 ${
                            (product.stock || 0) === 0 ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                          disabled={(product.stock || 0) === 0}
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add to Invoice</span>
                        </button>
                        
                        <button
                          onClick={() => handleEdit(product)}
                          className="bg-gray-600 text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center space-x-1"
                        >
                          <Edit2 className="h-4 w-4" />
                          <span>Edit</span>
                        </button>
                        
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Stock Update Modal */}
      {stockModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Update Stock - {stockModal.product.name}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Current Stock
                </label>
                <input
                  type="text"
                  value={stockModal.product.stock || 0}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  New Stock
                </label>
                <input
                  type="number"
                  min="0"
                  defaultValue={stockModal.product.stock || 0}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setStockModal(null)}
                className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Handle stock update logic
                  setStockModal(null);
                }}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
