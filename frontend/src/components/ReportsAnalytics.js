import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, FileSpreadsheet, Package, Receipt, Users } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const ReportsAnalytics = () => {
  const { user, getUserData } = useUser();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter] = useState('month');

  useEffect(() => {
    if (user) {
      Promise.all([
        getUserData('products'),
        getUserData('customers'),
        getUserData('invoices')
      ]).then(([productsData, customersData, invoicesData]) => {
        setProducts(productsData || []);
        setCustomers(customersData || []);
        setInvoices(invoicesData || []);
      });
    }
  }, [user]);

  const calculateTotal = (invoice) => (invoice.items || []).reduce((sum, item) => {
    const subtotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);
    return sum + subtotal + subtotal * ((Number(item.gst) || 0) / 100);
  }, 0);

  const filteredInvoices = useMemo(() => {
    const now = new Date();
    return invoices.filter(invoice => {
      const invoiceDate = new Date(invoice.invoice?.date || invoice.createdAt || invoice.date);
      if (filter === 'today') return invoiceDate.toDateString() === now.toDateString();
      if (filter === 'week') return invoiceDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      if (filter === 'month') return invoiceDate.getMonth() === now.getMonth() && invoiceDate.getFullYear() === now.getFullYear();
      return true;
    });
  }, [invoices, filter]);

  const revenue = filteredInvoices.reduce((sum, invoice) => sum + calculateTotal(invoice), 0);
  const gst = filteredInvoices.reduce((sum, invoice) => {
    return sum + (invoice.items || []).reduce((itemSum, item) => {
      const subtotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);
      return itemSum + subtotal * ((Number(item.gst) || 0) / 100);
    }, 0);
  }, 0);
  const stockValue = products.reduce((sum, product) => sum + ((product.stock || 0) * (product.price || 0)), 0);

  const exportCsv = (rows, fileName) => {
    const csv = rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportSalesReport = () => {
    exportCsv([
      ['Invoice Number', 'Customer', 'Date', 'Amount'],
      ...filteredInvoices.map(invoice => [
        invoice.invoice?.number || invoice.id,
        invoice.customer?.name || '',
        invoice.invoice?.date || invoice.createdAt || '',
        calculateTotal(invoice).toFixed(2)
      ])
    ], 'sales-report.csv');
  };

  const exportStockReport = () => {
    exportCsv([
      ['Product', 'Code', 'Category', 'Stock', 'Price', 'Stock Value'],
      ...products.map(product => [
        product.name,
        product.code || '',
        product.category || '',
        product.stock || 0,
        product.price || 0,
        ((product.stock || 0) * (product.price || 0)).toFixed(2)
      ])
    ], 'stock-report.csv');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
          <p className="text-sm text-gray-500">Sales, GST, stock, products, and customer performance.</p>
        </div>
        <select value={filter} onChange={(event) => setFilter(event.target.value)} className="input-field md:w-44">
          <option value="today">Today</option>
          <option value="week">Last 7 Days</option>
          <option value="month">This Month</option>
          <option value="all">All Time</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card"><Receipt className="h-6 w-6 text-blue-600 mb-3" /><p className="text-sm text-gray-500">Sales</p><p className="text-2xl font-bold">?{revenue.toLocaleString('en-IN')}</p></div>
        <div className="card"><BarChart3 className="h-6 w-6 text-green-600 mb-3" /><p className="text-sm text-gray-500">GST</p><p className="text-2xl font-bold">?{gst.toLocaleString('en-IN')}</p></div>
        <div className="card"><Package className="h-6 w-6 text-purple-600 mb-3" /><p className="text-sm text-gray-500">Stock Value</p><p className="text-2xl font-bold">?{stockValue.toLocaleString('en-IN')}</p></div>
        <div className="card"><Users className="h-6 w-6 text-orange-600 mb-3" /><p className="text-sm text-gray-500">Customers</p><p className="text-2xl font-bold">{customers.length}</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Sales Report</h3>
            <button onClick={exportSalesReport} className="btn-primary flex items-center gap-2"><Download className="h-4 w-4" /> CSV</button>
          </div>
          <div className="space-y-3">
            {filteredInvoices.slice(-8).reverse().map(invoice => (
              <div key={invoice.id} className="flex justify-between border-b border-gray-100 pb-3">
                <div>
                  <p className="font-medium">#{invoice.invoice?.number || invoice.id}</p>
                  <p className="text-sm text-gray-500">{invoice.customer?.name || 'Walk-in Customer'}</p>
                </div>
                <p className="font-semibold">?{calculateTotal(invoice).toFixed(2)}</p>
              </div>
            ))}
            {filteredInvoices.length === 0 && <p className="text-sm text-gray-500">No invoices in this period.</p>}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Stock Report</h3>
            <button onClick={exportStockReport} className="btn-secondary flex items-center gap-2"><FileSpreadsheet className="h-4 w-4" /> CSV</button>
          </div>
          <div className="space-y-3">
            {products.slice(0, 8).map(product => (
              <div key={product.id} className="flex justify-between border-b border-gray-100 pb-3">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-500">Stock {product.stock || 0}</p>
                </div>
                <p className="font-semibold">?{(((product.stock || 0) * (product.price || 0))).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsAnalytics;
