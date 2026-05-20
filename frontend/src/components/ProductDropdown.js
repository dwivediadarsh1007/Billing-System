import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Package } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const ProductDropdown = ({ selectedProduct, onProductSelect, onAddNewProduct, placeholder = "Search products..." }) => {
  const { user, getUserData } = useUser();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Load products on component mount
  useEffect(() => {
    loadProducts();
  }, []);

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

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await getUserData('products');
      setProducts(productsData || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.code && product.code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleProductSelect = (product) => {
    onProductSelect(product);
    setSearchTerm(''); // Clear search after selection
    setIsOpen(false);
  };

  const handleInputChange = (value) => {
    setSearchTerm(value);
    setIsOpen(true);
    
    // If exact match found, select it
    const exactMatch = products.find(product => 
      product.name.toLowerCase() === value.toLowerCase()
    );
    if (exactMatch) {
      handleProductSelect(exactMatch);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const firstMatch = filteredProducts[0];
      if (firstMatch) {
        handleProductSelect(firstMatch);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const displayValue = searchTerm; // Always show search term (will be empty after selection)

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
        <input
          type="text"
          value={displayValue}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
        />
        {selectedProduct && (
          <button
            onClick={() => {
              onProductSelect(null);
              setSearchTerm('');
            }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <Plus className="h-4 w-4 rotate-45" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading products...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-4 text-center">
              <Package className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                {searchTerm ? 'No products found' : 'No products available'}
              </p>
              {searchTerm && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onAddNewProduct(searchTerm);
                  }}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                >
                  Add "{searchTerm}" as new product
                </button>
              )}
            </div>
          ) : (
            <div className="py-1">
              {filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleProductSelect(product)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-green-100 dark:bg-green-900/20 rounded flex items-center justify-center">
                      <Package className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {product.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {product.code && `Code: ${product.code} • `}
                        rs.{product.price.toFixed(2)} • {product.gst}% GST
                        {product.stock !== undefined && (
                          <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                            product.stock === 0 
                              ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' 
                              : product.stock <= 10 
                                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' 
                                : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                          }`}>
                            Stock: {product.stock || 0}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    rs.{product.price.toFixed(2)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductDropdown;
