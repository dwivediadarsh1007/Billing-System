import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../contexts/AdminContext';
import AdminSidebar from './AdminSidebar';
import Overview from './modules/Overview';
import UsersManagement from './modules/UsersManagement';
import BusinessAccounts from './modules/BusinessAccounts';
import ProductsMonitoring from './modules/ProductsMonitoring';
import InvoiceMonitoring from './modules/InvoiceMonitoring';
import RevenueAnalytics from './modules/RevenueAnalytics';
import SubscriptionPlans from './modules/SubscriptionPlans';
import StockMonitoring from './modules/StockMonitoring';
import Reports from './modules/Reports';
import Settings from './modules/Settings';

const AdminDashboard = () => {
  const { fetchAdminData, loading, adminData } = useAdmin();
  const [currentModule, setCurrentModule] = useState('overview');

  useEffect(() => {
    fetchAdminData();
    // Refresh data every 60 seconds for real-time feel
    const interval = setInterval(fetchAdminData, 60000);
    return () => clearInterval(interval);
  }, [fetchAdminData]);

  const renderModule = () => {
    if (loading && !adminData) {
      return (
        <div className="flex h-full items-center justify-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
    }

    if (!adminData) return null;

    switch (currentModule) {
      case 'overview': return <Overview data={adminData} />;
      case 'users': return <UsersManagement data={adminData} />;
      case 'businesses': return <BusinessAccounts data={adminData} />;
      case 'products': return <ProductsMonitoring data={adminData} />;
      case 'invoices': return <InvoiceMonitoring data={adminData} />;
      case 'revenue': return <RevenueAnalytics data={adminData} />;
      case 'subscriptions': return <SubscriptionPlans data={adminData} />;
      case 'stock': return <StockMonitoring data={adminData} />;
      case 'reports': return <Reports data={adminData} />;
      case 'settings': return <Settings data={adminData} />;
      default: return <Overview data={adminData} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar currentModule={currentModule} setCurrentModule={setCurrentModule} />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen">
        <header className="flex items-center justify-between mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 capitalize">
              {currentModule.replace(/([A-Z])/g, ' $1').trim()}
            </h2>
            <p className="text-sm text-gray-500">
              Live SaaS Management Console
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium px-3 py-1 bg-green-100 text-green-700 rounded-full flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              System Online
            </span>
            <button 
              onClick={fetchAdminData}
              className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-semibold transition-colors"
            >
              Force Refresh
            </button>
          </div>
        </header>

        {renderModule()}
      </main>
    </div>
  );
};

export default AdminDashboard;
