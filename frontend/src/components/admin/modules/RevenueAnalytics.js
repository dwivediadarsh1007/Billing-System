import React from 'react';
import { TrendingUp, DollarSign, PieChart, BarChart4, ArrowUpRight, ArrowDownRight, Globe } from 'lucide-react';

const RevenueAnalytics = ({ data }) => {
  const invoices = data.invoices || [];
  
  const totalRevenue = invoices.reduce((sum, inv) => {
    return sum + (inv.items?.reduce((s, item) => s + (item.price * item.quantity * (1 + (item.gst || 0) / 100)), 0) || 0);
  }, 0);

  const monthlyData = [
    { month: 'Jan', rev: 45000 }, { month: 'Feb', rev: 52000 }, { month: 'Mar', rev: 48000 },
    { month: 'Apr', rev: 61000 }, { month: 'May', rev: 55000 }, { month: 'Jun', rev: 67000 },
    { month: 'Jul', rev: 72000 }, { month: 'Aug', rev: 68000 }, { month: 'Sep', rev: 81000 },
    { month: 'Oct', rev: 89000 }, { month: 'Nov', rev: 94000 }, { month: 'Dec', rev: 105000 }
  ];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <DollarSign size={20} />
            </div>
            <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg text-xs font-bold">
              <ArrowUpRight size={14} /> +24%
            </div>
          </div>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Global Revenue</p>
          <h4 className="text-2xl font-black text-gray-900 mt-1">rs.{totalRevenue.toLocaleString()}</h4>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp size={20} />
            </div>
            <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg text-xs font-bold">
              <ArrowUpRight size={14} /> +18%
            </div>
          </div>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Avg Transaction</p>
          <h4 className="text-2xl font-black text-gray-900 mt-1">rs.{(totalRevenue / (invoices.length || 1)).toLocaleString(undefined, {maximumFractionDigits: 0})}</h4>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
              <Globe size={20} />
            </div>
            <div className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-0.5 rounded-lg text-xs font-bold">
              <ArrowDownRight size={14} /> -2%
            </div>
          </div>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">SaaS Conversion</p>
          <h4 className="text-2xl font-black text-gray-900 mt-1">4.8%</h4>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl">
              <PieChart size={20} />
            </div>
            <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg text-xs font-bold">
              <ArrowUpRight size={14} /> +12%
            </div>
          </div>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">System Efficiency</p>
          <h4 className="text-2xl font-black text-gray-900 mt-1">99.9%</h4>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <BarChart4 size={20} className="text-blue-500" /> Revenue Forecast
            </h3>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 text-xs font-bold bg-blue-50 text-blue-600 rounded-lg">Revenue</button>
              <button className="px-3 py-1.5 text-xs font-bold text-gray-400 hover:text-gray-600 rounded-lg transition-colors">Tax (GST)</button>
            </div>
          </div>
          
          <div className="h-72 flex items-end justify-between gap-3">
            {monthlyData.map((d, i) => (
              <div key={i} className="flex-1 group relative h-full flex flex-col justify-end">
                <div 
                  className="bg-blue-500/20 group-hover:bg-blue-500 transition-all rounded-t-lg w-full" 
                  style={{ height: `${(d.rev / 110000) * 100}%` }}
                ></div>
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 shadow-xl">
                  rs.{d.rev.toLocaleString()}
                </div>
                <span className="text-[10px] font-bold text-gray-400 text-center mt-3 uppercase tracking-tighter">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
          <h3 className="text-xl font-bold text-gray-900 mb-8">Revenue Sources</h3>
          <div className="space-y-6 flex-1">
            {[
              { label: 'SaaS Subscriptions', val: 65, color: 'bg-blue-500' },
              { label: 'Merchant Fees', val: 20, color: 'bg-emerald-500' },
              { label: 'Enterprise Setup', val: 10, color: 'bg-purple-500' },
              { label: 'Add-on Modules', val: 5, color: 'bg-orange-500' }
            ].map((source, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm font-bold text-gray-700 mb-2">
                  <span>{source.label}</span>
                  <span>{source.val}%</span>
                </div>
                <div className="h-2.5 bg-gray-50 rounded-full overflow-hidden">
                  <div className={`h-full ${source.color} rounded-full`} style={{ width: `${source.val}%` }}></div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 bg-gray-900 text-white hover:bg-black rounded-xl text-sm font-bold shadow-lg shadow-gray-200 transition-all">
            Detailed Financial Audit
          </button>
        </div>
      </div>
    </div>
  );
};

export default RevenueAnalytics;
