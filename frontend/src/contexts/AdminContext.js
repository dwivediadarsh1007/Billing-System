import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AdminContext = createContext();

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('invoice_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (admin) {
      localStorage.setItem('invoice_admin', JSON.stringify(admin));
    } else {
      localStorage.removeItem('invoice_admin');
    }
  }, [admin]);

  const loginAdmin = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (data.success) {
        setAdmin({ ...data.user, token: data.token });
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (error) {
      return { success: false, message: 'Connection error' };
    }
  };

  const logoutAdmin = () => {
    setAdmin(null);
    setAdminData(null);
  };

  const fetchAdminData = useCallback(async () => {
    if (!admin?.token) return null;
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/admin/data`, {
        headers: { 'Authorization': `Bearer ${admin.token}` }
      });
      const data = await response.json();
      if (data.success) {
        setAdminData(data.data);
        return data.data;
      } else {
        if (response.status === 401) logoutAdmin();
      }
    } catch (error) {
      console.error('Fetch admin data error:', error);
    } finally {
      setLoading(false);
    }
    return null;
  }, [admin, API_URL]);

  return (
    <AdminContext.Provider value={{
      admin,
      adminData,
      loading,
      loginAdmin,
      logoutAdmin,
      fetchAdminData
    }}>
      {children}
    </AdminContext.Provider>
  );
};
