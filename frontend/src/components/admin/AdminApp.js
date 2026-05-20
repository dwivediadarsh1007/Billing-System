import React from 'react';
import { AdminProvider, useAdmin } from '../../contexts/AdminContext';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

const AdminContent = () => {
  const { admin } = useAdmin();
  
  if (!admin) {
    return <AdminLogin />;
  }
  
  return <AdminDashboard />;
};

const AdminApp = () => {
  return (
    <AdminProvider>
      <AdminContent />
    </AdminProvider>
  );
};

export default AdminApp;
