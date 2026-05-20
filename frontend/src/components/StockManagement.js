import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Boxes, Minus, Package, Plus, Search } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const StockManagement = () => {
  const { user, getUserData, updateUserData } = useUser();
  const [products, setProducts] = useState([]);
  const [stockHistory, setStockHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    const [productsData, historyData] = await Promise.all([
      getUserData('products'),
      getUserData('stockHistory')
    ]);
    setProducts(productsData || []);
    setStockHistory(historyData || []);
  };

  const filteredProducts = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return products.filter(product =>
      (product.name || '').toLowerCase().includes(term) ||
      (product.code || '').toLowerCase().includes(term)
    );
  }, [products, searchTerm]);

  const lowStock = products.filter(product => (product.stock || 0) > 0 && (product.stock || 0) < 10);
  const outOfStock = products.filter(product => (product.stock || 0) === 0);

  const adjustStock = async (product, delta) => {
    const currentStock = product.stock || 0;
    const nextStock = Math.max(0, currentStock + delta);
    const actualDelta = nextStock - currentStock;

    if (actualDelta === 0) return;

    setBusyId(product.id);
    const updatedProduct = {
      ...product,
      stock: nextStock,
      lastUpdated: new Date().toISOString()
    };

    await updateUserData('products', updatedProduct, 'update');
    await updateUserData('stockHistory', {
      productId: product.id,
      productName: product.name,
      type: actualDelta > 0 ? 'manual_add' : 'manual_reduce',
      quantityAdded: actualDelta > 0 ? actualDelta : 0,
      quantitySold: actualDelta < 0 ? Math.abs(actualDelta) : 0,
      remainingStock: nextStock,
      date: new Date().toISOString()
    }, 'add');

    await loadData();
    setBusyId('');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total SKUs</p>
              <p className="text-2xl font-bold">{products.length}</p>
            </div>
            <Boxes className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Low Stock</p>
              <p className="text-2xl font-bold text-yellow-600">{lowStock.length}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">{outOfStock.length}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold">Stock Control</h2>
          <div className="relative md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search product or code"
              className="input-field pl-10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map(product => (
                <tr key={product.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{product.name}</td>
                  <td className="px-4 py-3 text-gray-500">{product.code || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      (product.stock || 0) === 0 ? 'bg-red-100 text-red-700' :
                      (product.stock || 0) < 10 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {product.stock || 0}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button disabled={busyId === product.id} onClick={() => adjustStock(product, -1)} className="btn-secondary flex items-center gap-1">
                        <Minus className="h-4 w-4" /> Reduce
                      </button>
                      <button disabled={busyId === product.id} onClick={() => adjustStock(product, 1)} className="btn-primary flex items-center gap-1">
                        <Plus className="h-4 w-4" /> Add
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Recent Stock Movement</h2>
        <div className="space-y-3">
          {stockHistory.slice(-8).reverse().map(entry => (
            <div key={entry.id || `${entry.productId}-${entry.date}`} className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-3">
                <Package className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="font-medium">{entry.productName}</p>
                  <p className="text-xs text-gray-500">{new Date(entry.date).toLocaleString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">{entry.quantityAdded ? `+${entry.quantityAdded}` : `-${entry.quantitySold || 0}`}</p>
                <p className="text-xs text-gray-500">Balance {entry.remainingStock}</p>
              </div>
            </div>
          ))}
          {stockHistory.length === 0 && <p className="text-sm text-gray-500">No stock movement yet.</p>}
        </div>
      </div>
    </div>
  );
};

export default StockManagement;
