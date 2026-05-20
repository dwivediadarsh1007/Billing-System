import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import optimizedApi from '../services/dataCache';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = api.getUser();
    const token = api.getToken();
    
    if (savedUser && token) {
      setUser(savedUser);
    } else if (savedUser && !token) {
      // Stale session — user saved but no token → clear everything and force re-login
      console.warn('Stale session detected (no token). Clearing and forcing re-login.');
      api.logout(); // clears both token and user from localStorage
    }
    setLoading(false);
  }, []);

  const login = async (userData) => {
    try {
      const response = await api.login(userData);
      if (response.success) {
        // ✅ Save token to localStorage so all subsequent API calls are authenticated
        if (response.token) {
          api.setToken(response.token);
        }
        api.setUser(response.user);
        setUser(response.user);
        return response;
      }
      throw new Error(response.message);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.register(userData);
      if (response.success) {
        // ✅ Save token to localStorage so all subsequent API calls are authenticated
        if (response.token) {
          api.setToken(response.token);
        }
        api.setUser(response.user);
        setUser(response.user);
        return response;
      }
      throw new Error(response.message);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const logout = () => {
    api.logout();
    setUser(null);
  };

  // Get user-specific data with caching
  const getUserData = async (dataType) => {
    if (!user) return null;
    
    try {
      if (dataType === 'products') {
        const response = await optimizedApi.apiCallWithCache('/products', {}, 'products');
        return response.products || [];
      } else if (dataType === 'customers') {
        const response = await optimizedApi.apiCallWithCache('/customers', {}, 'customers');
        return response.customers || [];
      } else if (dataType === 'businessInfo') {
        const response = await optimizedApi.apiCallWithCache('/business', {}, 'businessInfo');
        return response.businessInfo || {};
      } else if (dataType === 'settings') {
        const response = await optimizedApi.apiCallWithCache('/settings', {}, 'settings');
        return response.settings || {};
      } else if (dataType === 'invoices') {
        const response = await optimizedApi.apiCallWithCache('/invoices', {}, 'invoices');
        return response.invoices || [];
      } else if (dataType === 'stockHistory') {
        const response = await optimizedApi.apiCallWithCache('/stock-history', {}, 'stockHistory');
        return response.stockHistory || [];
      }
      return [];
    } catch (error) {
      console.error(`Error fetching ${dataType}:`, error);
      return [];
    }
  };

  // Get all initial data in one batch call
  const getAllInitialData = async () => {
    if (!user) return null;

    try {
      const requests = [
        { endpoint: '/products', cacheKey: 'products' },
        { endpoint: '/customers', cacheKey: 'customers' },
        { endpoint: '/business', cacheKey: 'businessInfo' },
        { endpoint: '/settings', cacheKey: 'settings' },
        { endpoint: '/invoices', cacheKey: 'invoices' },
        { endpoint: '/stock-history', cacheKey: 'stockHistory' }
      ];

      const results = await optimizedApi.batchApiCall(requests);
      
      return {
        products: results[0]?.products || [],
        customers: results[1]?.customers || [],
        businessInfo: results[2]?.businessInfo || {},
        settings: results[3]?.settings || {},
        invoices: results[4]?.invoices || [],
        stockHistory: results[5]?.stockHistory || []
      };
    } catch (error) {
      console.error('Error fetching initial data:', error);
      return null;
    }
  };

  // Set user-specific data with cache invalidation
  const setUserData = async (dataType, data) => {
    if (!user) return;
    
    // Guard: ensure token is present before making write calls
    const token = api.getToken();
    if (!token) {
      console.error('setUserData: No auth token found. Please log out and log back in.');
      throw new Error('Session expired. Please log out and log back in.');
    }
    
    try {
      if (dataType === 'products') {
        // Use bulk save for better performance and reliability
        await api.bulkSaveProducts(data);
        optimizedApi.invalidateCache('products');
      } else if (dataType === 'customers') {
        // For customers, save each one
        for (const item of data) {
          await api.saveCustomer(item);
        }
        optimizedApi.invalidateCache('customers');
      } else if (dataType === 'businessInfo') {
        await api.saveBusinessInfo(data);
        optimizedApi.invalidateCache('businessInfo');
      } else if (dataType === 'settings') {
        await api.saveSettings(data);
        optimizedApi.invalidateCache('settings');
      } else if (dataType === 'invoices') {
        for (const item of data) {
          await api.saveInvoice(item);
        }
        optimizedApi.invalidateCache('invoices');
      } else if (dataType === 'stockHistory') {
        for (const item of data) {
          await api.saveStockHistory(item);
        }
        optimizedApi.invalidateCache('stockHistory');
      }
    } catch (error) {
      console.error(`Error saving ${dataType}:`, error);
      throw error;
    }
  };

  // Update user-specific data (add/remove items) with cache invalidation
  const updateUserData = async (dataType, item, action = 'add') => {
    if (!user) return;
    
    try {
      if (dataType === 'products') {
        if (action === 'add' || action === 'update') {
          await api.saveProduct(item);
        } else if (action === 'remove') {
          await api.deleteProduct(item.id);
        }
        optimizedApi.invalidateCache('products');
      } else if (dataType === 'customers') {
        if (action === 'add') {
          await api.saveCustomer(item);
        } else if (action === 'update') {
          await api.updateCustomer(item.id, item);
        } else if (action === 'remove') {
          await api.deleteCustomer(item.id);
        }
        optimizedApi.invalidateCache('customers');
      } else if (dataType === 'invoices') {
        if (action === 'add' || action === 'update') {
          await api.saveInvoice(item);
        } else if (action === 'remove') {
          await api.deleteInvoice(item.id);
        }
        optimizedApi.invalidateCache('invoices');
      } else if (dataType === 'stockHistory') {
        if (action === 'add') {
          await api.saveStockHistory(item);
        }
        optimizedApi.invalidateCache('stockHistory');
      } else if (dataType === 'businessInfo') {
        await api.saveBusinessInfo(item);
        optimizedApi.invalidateCache('businessInfo');
        // Also update settings if it contains businessLogo
        if (item.businessLogo) {
          await api.saveSettings({ ...user.settings, businessLogo: item.businessLogo });
          optimizedApi.invalidateCache('settings');
        }
      }
    } catch (error) {
      console.error(`Error updating ${dataType}:`, error);
      throw error;
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    getUserData,
    getAllInitialData,
    setUserData,
    updateUserData
  };

  return (
    <UserContext.Provider value={value}>
      {!loading && children}
    </UserContext.Provider>
  );
};

export default UserContext;
