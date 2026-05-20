import React, { useState, useEffect } from 'react';
import { FileText, Calendar, DollarSign, Search, Eye, Download, Trash2, Filter, Copy, X, Printer } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const InvoiceHistory = ({ onDuplicateInvoice }) => {
  const { user, getUserData, updateUserData } = useUser();
  const [invoices, setInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  // Load invoices on mount
  useEffect(() => {
    if (user) {
      getUserData('invoices').then(savedInvoices => {
        if (Array.isArray(savedInvoices)) {
          setInvoices(savedInvoices);
        } else {
          setInvoices([]);
        }
      }).catch(error => {
        console.error('Error loading invoices:', error);
        setInvoices([]);
      });
    }
  }, [user, getUserData]);

  // Filter invoices based on search and status
  const filteredInvoices = Array.isArray(invoices) ? invoices.filter(invoice => {
    const matchesSearch = 
      invoice.invoice?.number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customer?.phone?.includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    
    // Date filtering
    const invoiceDate = new Date(invoice.invoice?.date || invoice.createdAt);
    const today = new Date();
    let matchesDate = true;
    
    if (dateFilter === 'today') {
      matchesDate = invoiceDate.toDateString() === today.toDateString();
    } else if (dateFilter === 'week') {
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchesDate = invoiceDate >= weekAgo;
    } else if (dateFilter === 'month') {
      const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
      matchesDate = invoiceDate >= monthAgo;
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  }) : [];

  const calculateTotal = (items) => {
    return items?.reduce((total, item) => {
      const subtotal = item.quantity * item.price;
      const gstAmount = subtotal * (item.gst / 100);
      return total + subtotal + gstAmount;
    }, 0) || 0;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleViewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setShowPreview(true);
  };

  const handleDeleteInvoice = async (invoiceId) => {
    if (window.confirm('Are you sure you want to delete this invoice? This action cannot be undone.')) {
      try {
        await updateUserData('invoices', { id: invoiceId }, 'remove');
        setInvoices(prev => prev.filter(invoice => invoice.id !== invoiceId));
      } catch (error) {
        console.error('Error deleting invoice:', error);
      }
    }
  };

  const handleDuplicateInvoice = (invoice) => {
    if (onDuplicateInvoice) {
      onDuplicateInvoice(invoice);
    }
  };

  const handleDownloadInvoice = async (invoice) => {
    try {
      // Create a temporary div for the invoice content
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '-9999px';
      tempDiv.style.width = '210mm';
      tempDiv.style.padding = '20px';
      tempDiv.style.backgroundColor = 'white';
      tempDiv.style.fontFamily = 'Arial, sans-serif';
      
      // Generate invoice HTML
      tempDiv.innerHTML = generateInvoiceHTML(invoice);
      document.body.appendChild(tempDiv);
      
      // Convert to canvas and then PDF
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 190;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 10;
      
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      // Clean up
      document.body.removeChild(tempDiv);
      
      // Download PDF
      const fileName = `Invoice_${invoice.invoice?.number || invoice.id}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
    } catch (error) {
      console.error('Error downloading invoice:', error);
      // Fallback to print if PDF generation fails
      window.print();
    }
  };

  const generateInvoiceHTML = (invoice) => {
    const total = calculateTotal(invoice.items || []);
    const subtotal = invoice.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
    const totalGST = invoice.items?.reduce((sum, item) => sum + (item.price * item.quantity * item.gst / 100), 0) || 0;
    
    return `
      <div style="max-width: 800px; margin: 0 auto; padding: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 30px;">
          <div>
            <h1 style="margin: 0; color: #333; font-size: 24px;">INVOICE</h1>
            <p style="margin: 5px 0; color: #666;">#${invoice.invoice?.number || invoice.id}</p>
            <p style="margin: 5px 0; color: #666;">Date: ${new Date(invoice.createdAt).toLocaleDateString()}</p>
          </div>
          <div style="text-align: right;">
            <h2 style="margin: 0; color: #333; font-size: 18px;">${invoice.businessInfo?.shopName || 'Your Business'}</h2>
            <p style="margin: 5px 0; color: #666;">${invoice.businessInfo?.address || ''}</p>
            <p style="margin: 5px 0; color: #666;">Phone: ${invoice.businessInfo?.phone || ''}</p>
            <p style="margin: 5px 0; color: #666;">GSTIN: ${invoice.businessInfo?.gstin || ''}</p>
          </div>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h3 style="margin: 0 0 10px 0; color: #333;">Bill To:</h3>
          <p style="margin: 5px 0; color: #333; font-weight: bold;">${invoice.customer?.name || 'N/A'}</p>
          <p style="margin: 5px 0; color: #666;">${invoice.customer?.address || ''}</p>
          <p style="margin: 5px 0; color: #666;">Phone: ${invoice.customer?.phone || ''}</p>
          <p style="margin: 5px 0; color: #666;">GSTIN: ${invoice.customer?.gstin || ''}</p>
        </div>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f5f5f5;">
              <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">Item Description</th>
              <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Qty</th>
              <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Price</th>
              <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">GST %</th>
              <th style="padding: 10px; text-align: right; border: 1px solid #ddd;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items?.map(item => `
              <tr>
                <td style="padding: 10px; border: 1px solid #ddd;">${item.name}</td>
                <td style="padding: 10px; text-align: right; border: 1px solid #ddd;">${invoice.currency || '₹'}${item.price.toFixed(2)}</td>
                <td style="padding: 10px; text-align: center; border: 1px solid #ddd;">${item.quantity}</td>
                <td style="padding: 10px; text-align: right; border: 1px solid #ddd;">${item.gst}%</td>
                <td style="padding: 10px; text-align: right; border: 1px solid #ddd;">${invoice.currency || '₹'}${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('') || ''}
          </tbody>
        </table>
        
        <div style="text-align: right;">
          <p style="margin: 5px 0;"><strong>Subtotal:</strong> ${invoice.currency || '₹'}${subtotal.toFixed(2)}</p>
          <p style="margin: 5px 0;"><strong>GST:</strong> ${invoice.currency || '₹'}${totalGST.toFixed(2)}</p>
          <p style="margin: 5px 0; font-size: 18px;"><strong>Total:</strong> ${invoice.currency || '₹'}${total.toFixed(2)}</p>
        </div>
        
        <div style="margin-top: 40px;">
          <h4 style="margin: 0 0 10px 0; color: #333;">Bank Details:</h4>
          <p style="margin: 5px 0; color: #666;">Bank: ${invoice.businessInfo?.bank?.bankName || ''}</p>
          <p style="margin: 5px 0; color: #666;">Account: ${invoice.businessInfo?.bank?.accountHolderName || ''}</p>
          <p style="margin: 5px 0; color: #666;">A/C No: ${invoice.businessInfo?.bank?.accountNumber || ''}</p>
          <p style="margin: 5px 0; color: #666;">IFSC: ${invoice.businessInfo?.bank?.ifsc || ''}</p>
        </div>
      </div>
    `;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'draft':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    }
  };

  const InvoicePreview = ({ invoice, onClose }) => {
    if (!invoice) return null;

    const total = calculateTotal(invoice.items || []);
    const subtotal = invoice.items?.reduce((sum, item) => sum + (item.quantity * item.price), 0) || 0;
    const totalGST = total - subtotal;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-8">
            {/* Invoice Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">INVOICE</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">#{invoice.invoice?.number || 'N/A'}</p>
              </div>
              <div className="text-right">
                <div className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                  {invoice.status?.toUpperCase() || 'DRAFT'}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Date: {formatDate(invoice.createdAt)}
                </p>
              </div>
            </div>

            {/* Business and Customer Info */}
            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">FROM:</h3>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <p className="font-medium text-gray-900 dark:text-white">{invoice.business?.name}</p>
                  <p>{invoice.business?.address}</p>
                  <p>GSTIN: {invoice.business?.gstin}</p>
                  <p>Phone: {invoice.business?.phone}</p>
                  <p>Email: {invoice.business?.email}</p>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">TO:</h3>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <p className="font-medium text-gray-900 dark:text-white">{invoice.customer?.name}</p>
                  <p>{invoice.customer?.address}</p>
                  <p>Phone: {invoice.customer?.phone}</p>
                  <p>Email: {invoice.customer?.email}</p>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-8">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2 text-sm font-semibold text-gray-900 dark:text-white">Item Description</th>
                    <th className="text-center py-2 text-sm font-semibold text-gray-900 dark:text-white">Qty</th>
                    <th className="text-right py-2 text-sm font-semibold text-gray-900 dark:text-white">Price</th>
                    <th className="text-right py-2 text-sm font-semibold text-gray-900 dark:text-white">GST</th>
                    <th className="text-right py-2 text-sm font-semibold text-gray-900 dark:text-white">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items?.map((item, index) => (
                    <tr key={index} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="py-3 text-sm text-gray-900 dark:text-white">{item.name}</td>
                      <td className="py-3 text-sm text-center text-gray-900 dark:text-white">{item.quantity}</td>
                      <td className="py-3 text-sm text-right text-gray-900 dark:text-white">
                        {invoice.currency || '₹'}{item.price.toFixed(2)}
                      </td>
                      <td className="py-3 text-sm text-right text-gray-900 dark:text-white">{item.gst}%</td>
                      <td className="py-3 text-sm text-right font-medium text-gray-900 dark:text-white">
                        {invoice.currency || '₹'}{(item.quantity * item.price * (1 + item.gst / 100)).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total */}
            <div className="flex justify-end mb-8">
              <div className="w-64">
                <div className="flex justify-between py-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Subtotal:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {invoice.currency || '₹'}{subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">GST:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {invoice.currency || '₹'}{totalGST.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-base font-semibold text-gray-900 dark:text-white">Total:</span>
                  <span className="text-base font-bold text-primary-600 dark:text-primary-400">
                    {invoice.currency || '₹'}{total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Notes:</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{invoice.notes}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className="btn-secondary"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="btn-primary flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download/Print</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <FileText className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Invoice History
          </h2>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10 w-64"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-32"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input-field w-32"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Invoice #
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  <div className="flex flex-col items-center">
                    <FileText className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-lg font-medium">No invoices found</p>
                    <p className="text-sm mt-1">Create your first invoice to see it here</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                        <FileText className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          #{invoice.invoice?.number || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {invoice.customer?.name || 'N/A'}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {invoice.customer?.phone || 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900 dark:text-white">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      {formatDate(invoice.createdAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm font-medium text-gray-900 dark:text-white">
                      <DollarSign className="h-4 w-4 mr-1 text-gray-400" />
                      {invoice.currency || '₹'}{calculateTotal(invoice.items || []).toFixed(2)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.status)}`}>
                      {invoice.status?.toUpperCase() || 'DRAFT'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewInvoice(invoice)}
                        className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
                        title="View invoice"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDownloadInvoice(invoice)}
                        className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                        title="Download PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDuplicateInvoice(invoice)}
                        className="text-orange-600 hover:text-orange-900 dark:text-orange-400 dark:hover:text-orange-300"
                        title="Duplicate invoice"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteInvoice(invoice.id)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                        title="Delete invoice"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Invoice Preview Modal */}
      {showPreview && (
        <InvoicePreview
          invoice={selectedInvoice}
          onClose={() => {
            setShowPreview(false);
            setSelectedInvoice(null);
          }}
        />
      )}
    </div>
  );
};

export default InvoiceHistory;
