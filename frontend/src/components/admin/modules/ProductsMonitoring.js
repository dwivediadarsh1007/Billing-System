import React from 'react';
import { Package, Tag, Layers, AlertTriangle, TrendingDown, ArrowUpRight } from 'lucide-react';

const ProductsMonitoring = ({ data }) => {
  const products = data.products || [];
  
  const categories = products.reduce((acc, p) => {
    const cat = p.category || 'Uncategorized';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Top Bar Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Package size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Total SKUs</p>
            <h4 className="text-2xl font-black text-gray-900">{products.length}</h4>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <Layers size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Categories</p>
            <h4 className="text-2xl font-black text-gray-900">{Object.keys(categories).length}</h4>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Low Stock</p>
            <h4 className="text-2xl font-black text-gray-900">
              {products.filter(p => (p.stock || 0) < 10).length}
            </h4>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Category Distribution */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Inventory by Category</h3>
          <div className="space-y-4">
            {Object.entries(categories).map(([cat, count], i) => (
              <div key={i}>
                <div className="flex justify-between text-sm font-bold text-gray-700 mb-1.5">
                  <span>{cat}</span>
                  <span>{Math.round((count / products.length) * 100)}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full" 
                    style={{ width: `${(count / products.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Catalog Feed */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <h3 className="font-bold text-gray-900 uppercase text-sm tracking-widest">Master Product Feed</h3>
            <button className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1">
              Live Inspector <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-gray-100 overflow-y-auto max-h-[400px]">
            {products.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                    <Tag size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.code || 'NO-CODE'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">rs.{p.price?.toLocaleString()}</p>
                  <p className={`text-[10px] font-bold ${p.stock < 10 ? 'text-red-500' : 'text-green-500'}`}>
                    {p.stock || 0} in units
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

export default ProductsMonitoring;
