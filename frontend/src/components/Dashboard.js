import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Building2,
  DollarSign,
  FileText,
  History,
  Home,
  LogOut,
  Menu,
  Package,
  Settings,
  TrendingUp,
  User,
  Users,
  X
} from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import SmartInvoiceForm from './SmartInvoiceForm';
import Products from './Products';
import CustomerManager from './CustomerManager';
import BusinessProfile from './BusinessProfile';
import InvoiceHistory from './InvoiceHistory';
import StockManagement from './StockManagement';
import ReportsAnalytics from './ReportsAnalytics';
import SettingsPanel from './Settings';

const emptyInvoice = () => ({
  invoice: {
    number: '',
    date: new Date().toISOString(),
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  customer: {
    name: '',
    phone: '',
    email: '',
    address: '',
    gstin: '',
    pan: ''
  },
  items: [],
  discount: {
    type: 'fixed',
    value: 0
  },
  notes: '',
  currency: '₹'
});

const calculateInvoiceTotal = (invoice) => {
  const subtotal = (invoice.items || []).reduce((sum, item) => {
    const quantity = Number(item.quantity) || 0;
    const price = Number(item.price) || 0;
    const gst = Number(item.gst) || 0;
    return sum + (price * quantity * (1 + gst / 100));
  }, 0);

  const discount = invoice.discount?.type === 'percentage'
    ? subtotal * ((Number(invoice.discount?.value) || 0) / 100)
    : Number(invoice.discount?.value) || 0;

  return Math.max(0, subtotal - discount);
};

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="card p-5">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
        <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
      </div>
      <div className={`h-11 w-11 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </div>
);

const DashboardHome = ({ products, customers, invoices, stockHistory, currency: propCurrency, setActiveTab }) => {
  const currency = propCurrency === '?' || !propCurrency ? '₹' : propCurrency;
  const metrics = useMemo(() => {
    const today = new Date();
    const totalStockValue = products.reduce((sum, product) => {
      return sum + ((Number(product.stock) || 0) * (Number(product.price) || 0));
    }, 0);
    const totalStockUnits = products.reduce((sum, product) => sum + (Number(product.stock) || 0), 0);
    const lowStockProducts = products.filter(product => (Number(product.stock) || 0) > 0 && (Number(product.stock) || 0) < 10);
    const outOfStockProducts = products.filter(product => (Number(product.stock) || 0) === 0);
    const stockAlerts = [...outOfStockProducts, ...lowStockProducts];
    const todaysSales = invoices
      .filter(invoice => new Date(invoice.invoice?.date || invoice.createdAt || invoice.date).toDateString() === today.toDateString())
      .reduce((sum, invoice) => sum + calculateInvoiceTotal(invoice), 0);
    const monthlyRevenue = invoices
      .filter(invoice => {
        const invoiceDate = new Date(invoice.invoice?.date || invoice.createdAt || invoice.date);
        return invoiceDate.getMonth() === today.getMonth() && invoiceDate.getFullYear() === today.getFullYear();
      })
      .reduce((sum, invoice) => sum + calculateInvoiceTotal(invoice), 0);
    const soldProducts = invoices.reduce((acc, invoice) => {
      (invoice.items || []).forEach(item => {
        const key = item.id || item.code || item.name;
        if (!key) return;
        if (!acc[key]) {
          acc[key] = {
            id: key,
            name: item.name || 'Product',
            code: item.code || '',
            quantitySold: 0,
            revenue: 0
          };
        }
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;
        const gst = Number(item.gst) || 0;
        acc[key].quantitySold += quantity;
        acc[key].revenue += price * quantity * (1 + gst / 100);
      });
      return acc;
    }, {});

    return {
      totalProducts: products.length,
      totalStockUnits,
      totalCustomers: customers.length,
      totalStockValue,
      lowStockProducts,
      outOfStockProducts,
      stockAlerts,
      todaysSales,
      monthlyRevenue,
      totalInvoices: invoices.length,
      recentInvoices: invoices.slice(-8).reverse(),
      recentStock: stockHistory.slice(-8).reverse(),
      recentCustomers: [...customers]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 8),
      topSellingProducts: Object.values(soldProducts)
        .sort((a, b) => b.quantitySold - a.quantitySold)
        .slice(0, 8),
      topProducts: [...products]
        .sort((a, b) => ((b.stock || 0) * (b.price || 0)) - ((a.stock || 0) * (a.price || 0)))
        .slice(0, 8)
    };
  }, [products, customers, invoices, stockHistory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Business Overview</h2>
          <p className="text-sm text-gray-500 mt-1">
            Live sales, stock, customer, and invoice summary for your shop.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex gap-3">
          <button onClick={() => setActiveTab('invoice')} className="btn-primary flex items-center justify-center gap-2">
            <FileText className="h-4 w-4" /> Create Invoice
          </button>
          <button onClick={() => setActiveTab('products')} className="btn-secondary flex items-center justify-center gap-2">
            <Package className="h-4 w-4" /> Add Product
          </button>
          <button onClick={() => setActiveTab('customers')} className="btn-secondary flex items-center justify-center gap-2">
            <Users className="h-4 w-4" /> Add Customer
          </button>
          <button onClick={() => setActiveTab('stock')} className="btn-secondary flex items-center justify-center gap-2">
            <TrendingUp className="h-4 w-4" /> Add Stock
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4">
        <StatCard title="Total Products" value={metrics.totalProducts} subtitle="Active product catalog" icon={Package} color="bg-blue-50 text-blue-600" />
        <StatCard title="Total Stock" value={`${metrics.totalStockUnits.toLocaleString('en-IN')} Units`} subtitle="Units available in inventory" icon={Package} color="bg-sky-50 text-sky-600" />
        <StatCard title="Total Customers" value={metrics.totalCustomers} subtitle="Saved buyer profiles" icon={Users} color="bg-cyan-50 text-cyan-600" />
        <StatCard title="Total Stock Value" value={`${currency}${metrics.totalStockValue.toLocaleString('en-IN')}`} subtitle="Stock x product price" icon={DollarSign} color="bg-emerald-50 text-emerald-600" />
        <StatCard title="Low Stock Products" value={metrics.lowStockProducts.length} subtitle="Stock below 10" icon={AlertCircle} color="bg-yellow-50 text-yellow-600" />
        <StatCard title="Out of Stock" value={metrics.outOfStockProducts.length} subtitle="Unavailable products" icon={AlertCircle} color="bg-red-50 text-red-600" />
        <StatCard title="Today's Sales" value={`${currency}${metrics.todaysSales.toLocaleString('en-IN')}`} subtitle="Invoices created today" icon={TrendingUp} color="bg-purple-50 text-purple-600" />
        <StatCard title="Monthly Revenue" value={`${currency}${metrics.monthlyRevenue.toLocaleString('en-IN')}`} subtitle="Current month sales" icon={BarChart3} color="bg-indigo-50 text-indigo-600" />
        <StatCard title="Total Invoices" value={metrics.totalInvoices} subtitle="Saved invoices" icon={FileText} color="bg-slate-50 text-slate-600" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Recent Invoices</h3>
              <p className="text-xs text-gray-500">Latest bills generated by your shop</p>
            </div>
            <button onClick={() => setActiveTab('history')} className="text-sm font-medium text-blue-600 hover:text-blue-700">View all</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="text-left px-5 py-3">Invoice</th>
                  <th className="text-left px-5 py-3">Customer</th>
                  <th className="text-right px-5 py-3">Amount</th>
                  <th className="text-right px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {metrics.recentInvoices.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-8 text-center text-gray-500">No invoices yet.</td>
                  </tr>
                ) : (
                  metrics.recentInvoices.map(invoice => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium text-gray-900">#{invoice.invoice?.number || invoice.id}</td>
                      <td className="px-5 py-3 text-gray-600">{invoice.customer?.name || 'Walk-in Customer'}</td>
                      <td className="px-5 py-3 text-right font-semibold text-gray-900">{currency}{calculateInvoiceTotal(invoice).toFixed(2)}</td>
                      <td className="px-5 py-3 text-right text-gray-500">{new Date(invoice.invoice?.date || invoice.createdAt || invoice.date).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Low Stock Alerts</h3>
              <p className="text-xs text-gray-500">Products that need restocking soon</p>
            </div>
            <button onClick={() => setActiveTab('stock')} className="text-sm font-medium text-blue-600 hover:text-blue-700">Manage stock</button>
          </div>
          <div className="divide-y divide-gray-100">
            {metrics.stockAlerts.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-500">No low stock alerts.</div>
            ) : (
              metrics.stockAlerts.slice(0, 8).map(product => {
                const stock = Number(product.stock) || 0;
                return (
                <div key={product.id} className="px-5 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.code || product.category || 'Product'}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-sm font-semibold ${
                    stock === 0 ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
                  }`}>
                    {stock === 0 ? 'Out of stock' : `${stock} left`}
                  </span>
                </div>
              );
              })
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Top Selling Products</h3>
              <p className="text-xs text-gray-500">Most sold products by quantity</p>
            </div>
            <button onClick={() => setActiveTab('reports')} className="text-sm font-medium text-blue-600 hover:text-blue-700">Reports</button>
          </div>
          <div className="divide-y divide-gray-100">
            {metrics.topSellingProducts.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-500">No sales data yet.</div>
            ) : (
              metrics.topSellingProducts.map(product => (
                <div key={product.id} className="px-5 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.code || 'Sold product'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{product.quantitySold.toLocaleString('en-IN')} sold</p>
                    <p className="text-xs text-gray-500">{currency}{product.revenue.toFixed(2)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Recent Customers</h3>
              <p className="text-xs text-gray-500">Latest customer records added</p>
            </div>
            <button onClick={() => setActiveTab('customers')} className="text-sm font-medium text-blue-600 hover:text-blue-700">Customers</button>
          </div>
          <div className="divide-y divide-gray-100">
            {metrics.recentCustomers.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-500">No customers added yet.</div>
            ) : (
              metrics.recentCustomers.map(customer => (
                <div key={customer.id || customer.phone || customer.name} className="px-5 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{customer.name}</p>
                    <p className="text-xs text-gray-500">{customer.phone || customer.email || 'No contact'}</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : 'Saved'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Stock Summary</h3>
              <p className="text-xs text-gray-500">Product-wise stock, price and stock value</p>
            </div>
            <button onClick={() => setActiveTab('products')} className="text-sm font-medium text-blue-600 hover:text-blue-700">Products</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="text-left px-5 py-3">Product</th>
                  <th className="text-right px-5 py-3">Stock</th>
                  <th className="text-right px-5 py-3">Price</th>
                  <th className="text-right px-5 py-3">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {metrics.topProducts.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-8 text-center text-gray-500">No products added yet.</td>
                  </tr>
                ) : (
                  metrics.topProducts.map(product => {
                    const stock = Number(product.stock) || 0;
                    const price = Number(product.price) || 0;
                    return (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3">
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.code || product.category || '-'}</p>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            stock === 0 ? 'bg-red-50 text-red-700' :
                            stock < 10 ? 'bg-yellow-50 text-yellow-700' :
                            stock <= 20 ? 'bg-amber-50 text-amber-700' :
                            'bg-green-50 text-green-700'
                          }`}>
                            {stock}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right text-gray-700">{currency}{price.toFixed(2)}</td>
                        <td className="px-5 py-3 text-right font-semibold text-gray-900">{currency}{(stock * price).toFixed(2)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Recent Stock Updates</h3>
              <p className="text-xs text-gray-500">Added stock, sold stock and remaining balance</p>
            </div>
            <button onClick={() => setActiveTab('stock')} className="text-sm font-medium text-blue-600 hover:text-blue-700">Stock</button>
          </div>
          <div className="divide-y divide-gray-100">
            {metrics.recentStock.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-500">No stock movement recorded yet.</div>
            ) : (
              metrics.recentStock.map(entry => (
                <div key={entry.id || `${entry.productId}-${entry.date}`} className="px-5 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{entry.productName}</p>
                    <p className="text-xs text-gray-500">{new Date(entry.date).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${entry.quantityAdded ? 'text-green-700' : 'text-red-700'}`}>
                      {entry.quantityAdded ? `+${entry.quantityAdded}` : `-${entry.quantitySold || 0}`}
                    </p>
                    <p className="text-xs text-gray-500">Remaining {entry.remainingStock || 0}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">All Sales Records</h3>
            <p className="text-xs text-gray-500">Complete recent sales list with customer and amount</p>
          </div>
          <button onClick={() => setActiveTab('history')} className="text-sm font-medium text-blue-600 hover:text-blue-700">Invoice History</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="text-left px-5 py-3">Invoice</th>
                <th className="text-left px-5 py-3">Customer</th>
                <th className="text-left px-5 py-3">Items</th>
                <th className="text-right px-5 py-3">Amount</th>
                <th className="text-right px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-gray-500">No sales records yet.</td>
                </tr>
              ) : (
                invoices.slice(-12).reverse().map(invoice => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-gray-900">#{invoice.invoice?.number || invoice.id}</td>
                    <td className="px-5 py-3 text-gray-700">{invoice.customer?.name || 'Walk-in Customer'}</td>
                    <td className="px-5 py-3 text-gray-500">{(invoice.items || []).length} items</td>
                    <td className="px-5 py-3 text-right font-semibold text-gray-900">{currency}{calculateInvoiceTotal(invoice).toFixed(2)}</td>
                    <td className="px-5 py-3 text-right text-gray-500">{new Date(invoice.invoice?.date || invoice.createdAt || invoice.date).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({ activeTab, setActiveTab, children }) => {
  const { user, logout, getUserData } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [stockHistory, setStockHistory] = useState([]);
  const [businessInfo, setBusinessInfo] = useState({});
  const [businessLogo, setBusinessLogo] = useState('');
  const [currency, setCurrency] = useState('₹');
  const [loading, setLoading] = useState(false);
  const [invoiceData, setInvoiceData] = useState(emptyInvoice);

  const currentTab = activeTab === 'overview' || !activeTab ? 'dashboard' : activeTab;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, description: 'Business overview' },
    { id: 'invoice', label: 'Create Invoice', icon: FileText, description: 'Fast billing' },
    { id: 'products', label: 'Products', icon: Package, description: 'Inventory catalog' },
    { id: 'customers', label: 'Customers', icon: Users, description: 'Customer database' },
    { id: 'profile', label: 'Business Profile', icon: Building2, description: 'Business & bank details' },
    { id: 'history', label: 'Invoice History', icon: History, description: 'Past invoices' },
    { id: 'stock', label: 'Stock Management', icon: TrendingUp, description: 'Inventory movement' },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3, description: 'Sales and GST reports' },
    { id: 'settings', label: 'Settings', icon: Settings, description: 'Billing preferences' }
  ];

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [productsData, customersData, invoicesData, stockHistoryData, businessData, settingsData] = await Promise.all([
        getUserData('products'),
        getUserData('customers'),
        getUserData('invoices'),
        getUserData('stockHistory'),
        getUserData('businessInfo'),
        getUserData('settings')
      ]);

      setProducts(productsData || []);
      setCustomers(customersData || []);
      setInvoices(invoicesData || []);
      setStockHistory(stockHistoryData || []);
      setBusinessInfo(businessData || {});
      setBusinessLogo((businessData || {}).businessLogo || (settingsData || {}).businessLogo || '');
      const rawCurrency = (businessData || {}).currency || (settingsData || {}).currency || '₹';
      setCurrency(rawCurrency === '?' ? '₹' : rawCurrency);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateInvoice = (invoice) => {
    setInvoiceData({
      ...invoice,
      invoice: {
        ...invoice.invoice,
        number: '',
        date: new Date().toISOString(),
        dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString()
      },
      id: undefined
    });
    setActiveTab('invoice');
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const renderContent = () => {
    if (currentTab === 'setup' && children) return children;

    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardHome
            products={products}
            customers={customers}
            invoices={invoices}
            stockHistory={stockHistory}
            currency={currency}
            setActiveTab={setActiveTab}
          />
        );
      case 'invoice':
        return (
          <SmartInvoiceForm
            invoiceData={invoiceData}
            setInvoiceData={setInvoiceData}
            currency={currency}
            businessLogo={businessLogo}
            businessInfo={businessInfo}
            onDuplicateInvoice={handleDuplicateInvoice}
          />
        );
      case 'products':
        return <Products />;
      case 'customers':
        return <CustomerManager />;
      case 'profile':
        return <BusinessProfile />;
      case 'history':
        return <InvoiceHistory onDuplicateInvoice={handleDuplicateInvoice} />;
      case 'stock':
        return <StockManagement />;
      case 'reports':
        return <ReportsAnalytics />;
      case 'settings':
        return <SettingsPanel />;
      default:
        return (
          <DashboardHome
            products={products}
            customers={customers}
            invoices={invoices}
            stockHistory={stockHistory}
            currency={currency}
            setActiveTab={setActiveTab}
          />
        );
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-gray-100 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed lg:static inset-y-0 left-0 z-50 w-72 min-w-[18rem] bg-white border-r border-gray-200 shadow-sm lg:translate-x-0 transition-transform duration-200 flex flex-col`}>
        <div className="h-16 px-5 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">Invoice Pro</p>
              <p className="text-xs text-gray-500">Business Management</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span className="min-w-0">
                  <span className="block font-semibold text-sm">{item.label}</span>
                  <span className={`block text-xs truncate ${isActive ? 'text-blue-500' : 'text-gray-500'}`}>
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-full bg-purple-600 flex items-center justify-center">
              <User className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.ownerName || user?.name || 'User'}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email || 'user@example.com'}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 font-medium">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      <section className="flex-1 min-w-0 flex flex-col h-screen">
        <header className="h-16 bg-white border-b border-gray-200 px-4 lg:px-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-gray-900 truncate">
                {menuItems.find(item => item.id === currentTab)?.label || 'Dashboard'}
              </h1>
              <p className="text-xs text-gray-500 truncate">
                {menuItems.find(item => item.id === currentTab)?.description || 'Business overview'}
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <span className="text-sm text-gray-500">Last updated: {new Date().toLocaleDateString()}</span>
            <button onClick={loadDashboardData} className="btn-primary">Refresh</button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-gray-500">Loading dashboard...</p>
              </div>
            </div>
          ) : (
            renderContent()
          )}
        </main>
      </section>
    </div>
  );
};

export default Dashboard;
