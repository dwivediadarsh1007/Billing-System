import React, { useState, useEffect, useRef } from 'react';
import { Search, Package, DollarSign, AlertCircle, TrendingDown, TrendingUp } from 'lucide-react';

const ProductSearchDropdown = ({ selectedProduct, onProductSelect, products, placeholder = "Search product..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const safeText = (value) => String(value ?? '').trim();
  const search = safeText(searchTerm).toLowerCase();

  // Filter products based on search
  const filteredProducts = products.filter(product =>
    safeText(product.name).toLowerCase().includes(search) ||
    safeText(product.code).toLowerCase().includes(search)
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

  const handleProductSelect = (product) => {
    onProductSelect(product);
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleInputChange = (value) => {
    setSearchTerm(value);
    setIsOpen(true);
  };

  const getStockStatus = (stock) => {
    if (stock === 0) {
      return {
        color: 'text-red-600 dark:text-red-400',
        bgColor: 'bg-red-100 dark:bg-red-900/20',
        label: 'Out of Stock',
        icon: AlertCircle
      };
    } else if (stock <= 10) {
      return {
        color: 'text-yellow-600 dark:text-yellow-400',
        bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
        label: 'Low Stock',
        icon: TrendingDown
      };
    } else {
      return {
        color: 'text-green-600 dark:text-green-400',
        bgColor: 'bg-green-100 dark:bg-green-900/20',
        label: 'In Stock',
        icon: TrendingUp
      };
    }
  };

  const displayProductName = safeText(selectedProduct?.name) || searchTerm;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={displayProductName}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
        />
        
        {selectedProduct && (
          <button
            onClick={() => {
              onProductSelect(null);
              setSearchTerm('');
            }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            ×
          </button>
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-80 overflow-auto">
          {filteredProducts.length === 0 ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
              {searchTerm ? 'No products found' : 'No products available'}
            </div>
          ) : (
            filteredProducts.map((product) => {
              const stockStatus = getStockStatus(product.stock || 0);
              const StockIcon = stockStatus.icon;
              
              return (
                <div
                  key={product.id}
                  onClick={() => handleProductSelect(product)}
                  className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <Package className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {safeText(product.name)}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            ?{(Number(product.price) || 0).toFixed(2)}
                          </span>
                          <span className={`text-sm font-bold ${stockStatus.color}`}>
                            | Stock: {product.stock || 0}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-4">
                          {safeText(product.code) && (
                            <span>Code: {safeText(product.code)}</span>
                          )}
                          <span className="flex items-center">
                            <DollarSign className="h-3 w-3 mr-1" />
                            {(Number(product.price) || 0).toFixed(2)}
                          </span>
                          <span className="flex items-center">
                            <span className="mr-1">GST:</span>
                            {product.gst}%
                          </span>
                        </div>
                      </div>
                      
                      {/* Stock warning for low/out of stock */}
                      {(product.stock || 0) <= 10 && (
                        <div className="mt-2 flex items-center space-x-1">
                          <StockIcon className={`h-3 w-3 ${stockStatus.color}`} />
                          <span className={`text-xs ${stockStatus.color}`}>
                            {stockStatus.label}: {product.stock || 0} units available
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default ProductSearchDropdown;
