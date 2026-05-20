// Inventory Management Utility
// Handles automatic stock updates for sales and restocking

export const inventoryManager = {
  // Update stock when an invoice is created (reduce stock)
  async updateStockOnSale(products, invoiceItems, updateUserData) {
    try {
      const updatedProducts = products.map(product => {
        const invoiceItem = invoiceItems.find(item => item.id === product.id);
        if (invoiceItem) {
          const currentStock = product.stock || 0;
          const quantitySold = invoiceItem.quantity || 0;
          const newStock = Math.max(0, currentStock - quantitySold);
          
          return {
            ...product,
            stock: newStock,
            lastUpdated: new Date().toISOString()
          };
        }
        return product;
      });

      // Update all products at once
      await updateUserData('products', updatedProducts);
      
      // Also call backend API to ensure persistence
      try {
        await fetch('http://localhost:5000/api/products/bulk-update', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            products: updatedProducts
          })
        });
        console.log('✅ Stock updates saved to backend database');
      } catch (apiError) {
        console.warn('⚠️ Backend API call failed, but local data updated:', apiError);
      }
      
      return {
        success: true,
        updatedProducts,
        message: 'Stock updated successfully'
      };
    } catch (error) {
      console.error('Error updating stock on sale:', error);
      return {
        success: false,
        message: 'Failed to update stock'
      };
    }
  },

  // Update stock when products are restocked (add stock)
  async updateStockOnRestock(products, restockItems, updateUserData) {
    try {
      const updatedProducts = products.map(product => {
        const restockItem = restockItems.find(item => item.id === product.id);
        if (restockItem) {
          const currentStock = product.stock || 0;
          const quantityAdded = restockItem.quantity || 0;
          const newStock = currentStock + quantityAdded;
          
          return {
            ...product,
            stock: newStock,
            lastUpdated: new Date().toISOString()
          };
        }
        return product;
      });

      // Update all products at once
      await updateUserData('products', updatedProducts);
      
      // Also call backend API to ensure persistence
      try {
        await fetch('http://localhost:5000/api/products/bulk-update', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            products: updatedProducts
          })
        });
        console.log('✅ Stock restock saved to backend database');
      } catch (apiError) {
        console.warn('⚠️ Backend API call failed, but local data updated:', apiError);
      }
      
      return {
        success: true,
        updatedProducts,
        message: 'Stock restocked successfully'
      };
    } catch (error) {
      console.error('Error updating stock on restock:', error);
      return {
        success: false,
        message: 'Failed to restock items'
      };
    }
  },

  // Check if sufficient stock is available
  checkStockAvailability(products, invoiceItems) {
    const stockIssues = [];
    
    invoiceItems.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (product) {
        const availableStock = product.stock || 0;
        const requestedQuantity = item.quantity || 0;
        
        if (availableStock < requestedQuantity) {
          stockIssues.push({
            productId: item.id,
            productName: item.name,
            availableStock,
            requestedQuantity,
            shortage: requestedQuantity - availableStock
          });
        }
      }
    });
    
    return {
      hasIssues: stockIssues.length > 0,
      issues: stockIssues,
      canFulfillOrder: stockIssues.length === 0
    };
  },

  // Get low stock alerts
  getLowStockAlerts(products, lowStockThreshold = 10) {
    return products.filter(product => {
      const stock = product.stock || 0;
      return stock > 0 && stock <= lowStockThreshold;
    });
  },

  // Get out of stock items
  getOutOfStockItems(products) {
    return products.filter(product => (product.stock || 0) === 0);
  },

  // Get stock status summary
  getStockSummary(products) {
    const totalProducts = products.length;
    const outOfStock = this.getOutOfStockItems(products).length;
    const lowStock = this.getLowStockAlerts(products).length;
    const inStock = totalProducts - outOfStock - lowStock;
    
    const totalStockValue = products.reduce((sum, product) => {
      return sum + ((product.stock || 0) * (product.price || 0));
    }, 0);

    return {
      totalProducts,
      inStock,
      lowStock,
      outOfStock,
      totalStockValue,
      stockHealthPercentage: totalProducts > 0 ? ((inStock / totalProducts) * 100).toFixed(1) : 0
    };
  }
};
