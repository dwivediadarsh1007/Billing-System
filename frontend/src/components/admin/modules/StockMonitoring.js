import React from 'react';
import { Box, AlertTriangle, ArrowUpRight, History, Package, Search, ChevronRight } from 'lucide-react';

const StockMonitoring = ({ data }) => {
  const stockHistory = data.stockHistory || [];
  const products = data.products || [];

  const lowStock = products.filter(p => (p.stock || 0) < 10);
  const outOfStock = products.filter(p => (p.stock || 0) === 0);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Total Inventory</p>
          <div className="flex items-end justify-between">
            <h4 className="text-2xl font-black text-gray-900">{products.length} Items</h4>
            <Package className="text-blue-100" size={32} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-orange-500">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Low Stock Warning</p>
          <div className="flex items-end justify-between">
            <h4 className="text-2xl font-black text-orange-600">{lowStock.length} Items</h4>
            <AlertTriangle className="text-orange-100" size={32} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-red-500">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Critical Shortage</p>
          <div className="flex items-end justify-between">
            <h4 className="text-2xl font-black text-red-600">{outOfStock.length} Items</h4>
            <Box className="text-red-100" size={32} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-emerald-500">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Movements (24h)</p>
          <div className="flex items-end justify-between">
            <h4 className="text-2xl font-black text-emerald-600">+{stockHistory.filter(h => h.type === 'manual_add').length} Units</h4>
            <ArrowUpRight className="text-emerald-100" size={32} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Critical Alerts */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Critical Alerts</h3>
            <span className="px-3 py-1 bg-red-50 text-red-600 text-[10px] font-black uppercase rounded-full">Requires Action</span>
          </div>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {[...outOfStock, ...lowStock].map((p, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-transparent hover:border-red-100 transition-all group">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${p.stock === 0 ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}>
                    {p.stock === 0 ? <Box size={20} /> : <AlertTriangle size={20} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 group-hover:text-red-600 transition-colors">{p.name}</p>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">{data.users?.find(u => u.id === p.userId)?.shopName || 'Unknown Shop'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-gray-900">{p.stock || 0} left</p>
                  <button className="text-[10px] font-black text-blue-600 uppercase hover:underline">Refill SKU</button>
                </div>
              </div>
            ))}
            {(outOfStock.length === 0 && lowStock.length === 0) && (
              <div className="text-center py-20 text-gray-400">
                <Package size={48} className="mx-auto mb-4 opacity-20" />
                <p className="font-bold">System stock levels are healthy</p>
              </div>
            )}
          </div>
        </div>

        {/* Global Stock History */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">System History</h3>
            <History size={20} className="text-gray-400" />
          </div>
          <div className="flex-1 space-y-6 overflow-y-auto max-h-[400px] pr-2">
            {stockHistory.slice().reverse().map((log, i) => (
              <div key={i} className="flex gap-4 relative">
                {i !== stockHistory.length - 1 && (
                  <div className="absolute left-4 top-8 bottom-[-24px] w-0.5 bg-gray-100"></div>
                )}
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center z-10 ${
                  log.type === 'sale' ? 'bg-blue-500 text-white shadow-lg shadow-blue-200' : 'bg-emerald-500 text-white shadow-lg shadow-emerald-200'
                }`}>
                  {log.type === 'sale' ? <ChevronRight size={14} /> : <ArrowUpRight size={14} />}
                </div>
                <div className="flex-1 pb-6">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold text-gray-900">{log.productName}</p>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                      log.type === 'sale' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {log.type === 'sale' ? `Sold ${log.quantitySold}` : `Refilled ${log.quantityAdded}`}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">
                    {data.users?.find(u => u.id === log.userId)?.shopName || 'Unknown Shop'} • {new Date(log.date).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockMonitoring;
