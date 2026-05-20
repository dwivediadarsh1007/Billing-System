import React from 'react';
import { 
  LayoutDashboard, Users, Building2, Package, 
  Receipt, TrendingUp, CreditCard, Box, 
  FileText, Settings, LogOut, ShieldCheck 
} from 'lucide-react';
import { useAdmin } from '../../contexts/AdminContext';

const AdminSidebar = ({ currentModule, setCurrentModule }) => {
  const { logoutAdmin, admin } = useAdmin();

  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users Management', icon: Users },
    { id: 'businesses', label: 'Business Accounts', icon: Building2 },
    { id: 'products', label: 'Products Monitoring', icon: Package },
    { id: 'invoices', label: 'Invoice Monitoring', icon: Receipt },
    { id: 'revenue', label: 'Revenue Analytics', icon: TrendingUp },
    { id: 'subscriptions', label: 'Subscription Plans', icon: CreditCard },
    { id: 'stock', label: 'Stock Monitoring', icon: Box },
    { id: 'reports', label: 'Export Reports', icon: FileText },
    { id: 'settings', label: 'Platform Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-gray-900 text-gray-300 flex flex-col h-screen fixed left-0 top-0 overflow-y-auto border-r border-gray-800">
      <div className="p-6 border-b border-gray-800 flex items-center gap-3">
        <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
          <ShieldCheck className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg tracking-tight">Super Admin</h1>
          <p className="text-xs text-gray-500">Invoice Pro Control</p>
        </div>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1">
        <div className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Platform Management
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentModule(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' 
                  : 'hover:bg-gray-800 hover:text-white text-gray-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="h-8 w-8 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700">
            <ShieldCheck className="h-4 w-4 text-gray-400" />
          </div>
          <div className="truncate">
            <p className="text-sm font-medium text-white truncate">{admin?.email}</p>
            <p className="text-xs text-gray-500">Super Administrator</p>
          </div>
        </div>
        <button
          onClick={logoutAdmin}
          className="w-full flex items-center gap-2 justify-center py-2 px-4 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium"
        >
          <LogOut className="h-4 w-4" />
          Secure Logout
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
