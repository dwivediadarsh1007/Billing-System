import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Package } from 'lucide-react';
import ItemSelector from './ItemSelector';
import { useUser } from '../contexts/UserContext';

const ItemTable = ({ invoiceData, setInvoiceData, currency: propCurrency }) => {
  const currency = propCurrency === '?' || !propCurrency ? '₹' : propCurrency;
  const { user, getUserData, setUserData } = useUser();
  const [productSuggestions, setProductSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState({});
  const [suggestedProducts, setSuggestedProducts] = useState({});

  // Load user-specific products
  useEffect(() => {
    if (user) {
      getUserData('products').then(savedProducts => {
        if (Array.isArray(savedProducts)) {
          setProductSuggestions(savedProducts);
        } else {
          setProductSuggestions([]);
        }
      }).catch(error => {
        console.error('Error loading product suggestions:', error);
        setProductSuggestions([]);
      });
    }
  }, [user, getUserData]);

  const calculateItemTotal = (quantity, price, gst) => {
    const subtotal = quantity * price;
    const gstAmount = subtotal * (gst / 100);
    return subtotal + gstAmount;
  };

  const handleItemChange = (itemId, field, value) => {
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          const updatedItem = { ...item, [field]: value };
          
          // Validate minimum quantity for quantity changes
          if (field === 'quantity') {
            const newQuantity = parseFloat(value) || 0;
            
            // Find if this item matches a product with minimum quantity
            const matchingProduct = productSuggestions.find(product => 
              product.name.toLowerCase() === item.name.toLowerCase()
            );
            
            if (matchingProduct && matchingProduct.minQuantity > 1) {
              const minQty = matchingProduct.minQuantity;
              if (newQuantity > 0 && newQuantity < minQty) {
                // Show warning and adjust to minimum quantity
                alert(`Minimum quantity for ${item.name} is ${minQty}. Quantity has been adjusted.`);
                updatedItem.quantity = minQty;
              } else {
                updatedItem.quantity = newQuantity;
              }
            } else {
              updatedItem.quantity = newQuantity;
            }
          }
          
          // Recalculate total when quantity, price, or GST changes
          if (['quantity', 'price', 'gst'].includes(field)) {
            const quantity = field === 'quantity' ? updatedItem.quantity : updatedItem.quantity;
            const price = field === 'price' ? parseFloat(value) || 0 : updatedItem.price;
            const gst = field === 'gst' ? parseFloat(value) || 0 : updatedItem.gst;
            updatedItem.total = calculateItemTotal(quantity, price, gst);
          }
          
          return updatedItem;
        }
        return item;
      })
    }));
  };

  const handleItemNameChange = (itemId, value) => {
    handleItemChange(itemId, 'name', value);
    
    // Show product suggestions if there's input
    if (value.length > 0) {
      const filtered = productSuggestions.filter(product => 
        product.name.toLowerCase().includes(value.toLowerCase())
      );
      setShowSuggestions(prev => ({ ...prev, [itemId]: filtered.length > 0 }));
      setSuggestedProducts(prev => ({ ...prev, [itemId]: filtered }));
    } else {
      setShowSuggestions(prev => ({ ...prev, [itemId]: false }));
    }
  };

  const selectProduct = (itemId, product) => {
    handleItemChange(itemId, 'name', product.name);
    handleItemChange(itemId, 'price', product.price);
    handleItemChange(itemId, 'gst', product.gst);
    // Set quantity to minimum quantity if specified
    const minQty = product.minQuantity || 1;
    handleItemChange(itemId, 'quantity', minQty);
    setShowSuggestions(prev => ({ ...prev, [itemId]: false }));
  };

  const addItem = () => {
    const newItem = {
      id: Date.now(),
      name: '',
      quantity: 1,
      price: 0,
      gst: 18,
      total: 0
    };
    setInvoiceData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  };

  // Handle item selection from ItemSelector
  const handleItemSelected = (selectedItem) => {
    const newItem = {
      id: Date.now(),
      name: selectedItem.name,
      quantity: selectedItem.quantity,
      price: selectedItem.price,
      gst: selectedItem.gst,
      total: calculateItemTotal(selectedItem.quantity, selectedItem.price, selectedItem.gst),
      isCustom: selectedItem.isCustom || false
    };
    
    setInvoiceData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  };

  const removeItem = (itemId) => {
    if (invoiceData.items.length > 1) {
      setInvoiceData(prev => ({
        ...prev,
        items: prev.items.filter(item => item.id !== itemId)
      }));
    }
  };

  const saveCurrentProducts = async () => {
    const validItems = invoiceData.items.filter(item => item.name && item.price > 0);
    if (validItems.length > 0 && user) {
      try {
        const savedProducts = await getUserData('products') || [];
        
        validItems.forEach(item => {
          const productData = {
            name: item.name,
            price: item.price,
            gst: item.gst
          };
          
          const existingIndex = savedProducts.findIndex(p => p.name.toLowerCase() === item.name.toLowerCase());
          if (existingIndex >= 0) {
            savedProducts[existingIndex] = productData;
          } else {
            savedProducts.push(productData);
          }
        });
        
        await setUserData('products', savedProducts);
        setProductSuggestions(savedProducts);
      } catch (error) {
        console.error('Error saving products:', error);
      }
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Package className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Items & Services
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={saveCurrentProducts}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Save Products
          </button>
        </div>
      </div>

      {/* Item Selector - New Dropdown System */}
      <div className="mb-6">
        <ItemSelector 
          onItemSelect={handleItemSelected}
          currency={currency}
          products={productSuggestions}
        />
      </div>

      {/* Current Items Table */}
      {invoiceData.items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-2 font-medium text-gray-700 dark:text-gray-300">
                  Item Name
                </th>
                <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300 w-24">
                  Quantity
                </th>
                <th className="text-right py-3 px-2 font-medium text-gray-700 dark:text-gray-300 w-32">
                  Price ({currency})
                </th>
                <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300 w-20">
                  GST (%)
                </th>
                <th className="text-right py-3 px-2 font-medium text-gray-700 dark:text-gray-300 w-32">
                  Total ({currency})
                </th>
                <th className="text-center py-3 px-2 font-medium text-gray-700 dark:text-gray-300 w-16">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {invoiceData.items.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-3 px-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {item.name}
                      </span>
                      {item.isCustom && (
                        <span className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded">
                          Custom
                        </span>
                      )}
                    </div>
                  </td>
                  
                  <td className="py-3 px-2">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                      className="input-field text-center"
                    />
                  </td>
                  
                  <td className="py-3 px-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.price}
                      onChange={(e) => handleItemChange(item.id, 'price', e.target.value)}
                      className="input-field text-right"
                      placeholder="0.00"
                      disabled={!item.isCustom}
                      title={!item.isCustom ? "Price from product catalog" : ""}
                    />
                  </td>
                  
                  <td className="py-3 px-2">
                    <select
                      value={item.gst}
                      onChange={(e) => handleItemChange(item.id, 'gst', e.target.value)}
                      className="input-field text-center"
                      disabled={!item.isCustom}
                      title={!item.isCustom ? "GST from product catalog" : ""}
                    >
                      <option value="0">0%</option>
                      <option value="5">5%</option>
                      <option value="12">12%</option>
                      <option value="18">18%</option>
                      <option value="28">28%</option>
                    </select>
                  </td>
                  
                  <td className="py-3 px-2 text-right font-medium text-gray-900 dark:text-white">
                    {currency}{item.total.toFixed(2)}
                  </td>
                  
                  <td className="py-3 px-2 text-center">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                      disabled={invoiceData.items.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {invoiceData.items.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Package className="h-12 w-12 mx-auto mb-4" />
          <p>No items added yet. Use the selector above to add items from your inventory.</p>
        </div>
      )}
    </div>
  );
};

export default ItemTable;
