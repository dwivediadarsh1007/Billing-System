import React, { useState, useEffect } from 'react';
import { Search, Package, Plus, Edit, X } from 'lucide-react';

const ItemSelector = ({ onItemSelect, currency: propCurrency, products }) => {
  const currency = propCurrency === '?' || !propCurrency ? '₹' : propCurrency;
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualItem, setManualItem] = useState({
    name: '',
    price: '',
    gst: '18',
    quantity: 1
  });

  // Filter products based on search
  useEffect(() => {
    if (searchTerm.length > 0) {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchTerm, products]);

  const handleProductSelect = (product) => {
    onItemSelect({
      ...product,
      quantity: product.minQuantity || 1
    });
    setShowDropdown(false);
    setSearchTerm('');
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualItem.name && manualItem.price) {
      onItemSelect({
        name: manualItem.name,
        price: parseFloat(manualItem.price),
        gst: parseFloat(manualItem.gst),
        quantity: parseInt(manualItem.quantity),
        isCustom: true
      });
      setManualItem({ name: '', price: '', gst: '18', quantity: 1 });
      setShowManualEntry(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search/Select Item */}
      <div className="relative">
        <div className="flex items-center space-x-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder="Search and select items from your inventory..."
              className="input-field pl-10 w-full"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowManualEntry(!showManualEntry)}
            className="btn-secondary flex items-center space-x-1"
          >
            <Edit className="h-4 w-4" />
            <span>Custom Item</span>
          </button>
        </div>

        {/* Dropdown with Products */}
        {showDropdown && (
          <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-64 overflow-y-auto">
            {filteredProducts.length === 0 ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                <Package className="h-8 w-8 mx-auto mb-2" />
                <p>No products found</p>
                <p className="text-sm">Try different search terms or add custom item</p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleProductSelect(product)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {product.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center space-x-2">
                        <span>{currency}{product.price.toFixed(2)}</span>
                        <span>•</span>
                        <span>GST {product.gst}%</span>
                        {product.code && (
                          <>
                            <span>•</span>
                            <span className="font-mono">{product.code}</span>
                          </>
                        )}
                        {product.minQuantity > 1 && (
                          <>
                            <span>•</span>
                            <span className="text-orange-600 dark:text-orange-400 font-medium">
                              Min. {product.minQuantity}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {product.category && (
                        <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
                          {product.category}
                        </span>
                      )}
                      <Plus className="h-4 w-4 text-primary-600" />
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Manual Entry Form */}
      {showManualEntry && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-900 dark:text-white">
              Add Custom Item
            </h3>
            <button
              onClick={() => setShowManualEntry(false)}
              className="p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          
          <form onSubmit={handleManualSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Item Name *
              </label>
              <input
                type="text"
                value={manualItem.name}
                onChange={(e) => setManualItem(prev => ({ ...prev, name: e.target.value }))}
                className="input-field"
                placeholder="Enter item name"
                required
              />
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Price ({currency}) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={manualItem.price}
                  onChange={(e) => setManualItem(prev => ({ ...prev, price: e.target.value }))}
                  className="input-field"
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  GST %
                </label>
                <select
                  value={manualItem.gst}
                  onChange={(e) => setManualItem(prev => ({ ...prev, gst: e.target.value }))}
                  className="input-field"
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
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={manualItem.quantity}
                  onChange={(e) => setManualItem(prev => ({ ...prev, quantity: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
            
            <div className="flex space-x-2">
              <button
                type="submit"
                className="btn-primary"
              >
                Add Custom Item
              </button>
              <button
                type="button"
                onClick={() => setShowManualEntry(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Close dropdown when clicking outside */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
};

export default ItemSelector;
