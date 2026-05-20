import React from 'react';
import { 
  Users, Building2, Package, Receipt, 
  TrendingUp, CreditCard, AlertCircle, Clock 
} from 'lucide-react';

const Overview = ({ data }) => {
  const stats = [
    { label: 'Total Users', value: data.users?.length || 0, icon: Users, color: 'bg-blue-500', trend: '+12%' },
    { label: 'Business Accounts', value: data.users?.length || 0, icon: Building2, color: 'bg-purple-500', trend: '+5%' },
    { label: 'Total Invoices', value: data.invoices?.length || 0, icon: Receipt, color: 'bg-emerald-500', trend: '+18%' },
    { label: 'Global Inventory', value: data.products?.length || 0, icon: Package, color: 'bg-orange-500', trend: '+3%' },
  ];

  const recentLogs = data.adminLogs || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color} text-white`}>
                <stat.icon size={24} />
              </div>
              <span className="text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-lg">
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{stat.value.toLocaleString()}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Analytics Summary */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Platform Performance</h3>
              <p className="text-sm text-gray-500 mt-1">Global revenue and user growth trajectory</p>
            </div>
            <select className="bg-gray-50 border-none rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 px-3 py-2">
              <option>Last 30 Days</option>
              <option>Last 6 Months</option>
              <option>This Year</option>
            </select>
          </div>
          
          <div className="h-64 flex items-end justify-between gap-2">
            {[45, 67, 43, 89, 56, 78, 92, 65, 45, 88, 76, 95].map((val, i) => (
              <div key={i} className="flex-1 group relative">
                <div 
                  className="bg-blue-100 group-hover:bg-blue-500 transition-colors rounded-t-lg w-full" 
                  style={{ height: `${val}%` }}
                ></div>
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  ${(val * 1234).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs font-medium text-gray-400">
            <span>Jan</span>
            <span>Feb</span>
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
            <span>Jul</span>
            <span>Aug</span>
            <span>Sep</span>
            <span>Oct</span>
            <span>Nov</span>
            <span>Dec</span>
          </div>
        </div>

        {/* System Health & Logs */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Clock size={20} className="text-blue-500" />
            System Activity
          </h3>
          <div className="space-y-6">
            {recentLogs.length > 0 ? (
              recentLogs.slice(0, 5).map((log, i) => (
                <div key={i} className="flex gap-4">
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                    log.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{log.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="text-gray-300" />
                </div>
                <p className="text-sm text-gray-500">No recent activity logs</p>
              </div>
            )}
          </div>
          <button className="w-full mt-8 py-3 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-xl text-sm font-bold transition-colors">
            View System Auditor
          </button>
        </div>
      </div>
    </div>
  );
};

export default Overview;
