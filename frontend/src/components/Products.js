import React, { useState, useEffect, useMemo } from 'react';
import { 
  Package, Plus, Edit2, Trash2, Search, X, Check, 
  Upload, Download, AlertCircle, Filter, ChevronRight,
  MoreVertical, ArrowUpRight, ArrowDownRight, Info
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useUser } from '../contexts/UserContext';

const Save = ({ size = 20 }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

const Products = () => {
  const { user, getUserData, setUserData, updateUserData } = useUser();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    price: '',
    gst: '18',
    stock: '0',
    defaultQuantity: '1',
    category: 'general',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importRows, setImportRows] = useState([]);
  const [duplicateMode, setDuplicateMode] = useState('merge');
  const [importSummary, setImportSummary] = useState(null);

  const safeText = (value) => String(value ?? '').trim();

  // Normalize product structure for consistent UI and storage
  const normalizeProduct = (product) => {
    const price = Number(product.price ?? product.Price ?? 0);
    const gst = Number(product.gst ?? product.GST ?? 18);
    const stock = Number(product.stock ?? product.Stock ?? 0);
    const defaultQuantity = Number(product.defaultQuantity ?? product['Default Quantity'] ?? 1);
    const name = safeText(product.name || product['Product Name']);
    const code = safeText(product.code || product['Product Code']);

    return {
      ...product,
      id: product.id || undefined, // Keep existing ID if present
      name,
      code,
      category: safeText(product.category || product.Category) || 'general',
      price: isNaN(price) ? 0 : price,
      gst: isNaN(gst) ? 18 : gst,
      stock: isNaN(stock) ? 0 : stock,
      defaultQuantity: isNaN(defaultQuantity) ? 1 : defaultQuantity,
      description: safeText(product.description || product.Description),
      updatedAt: new Date().toISOString()
    };
  };

  // Load products on component mount and automatically on login/refresh
  useEffect(() => {
    if (user) {
      loadProducts();
    }
  }, [user]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await getUserData('products');
      setProducts((productsData || []).map(normalizeProduct));
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.code.trim()) newErrors.code = 'Product code is required';
    if (!formData.price || Number(formData.price) < 0) newErrors.price = 'Price must be 0 or greater';
    if (formData.gst === '' || Number(formData.gst) < 0) newErrors.gst = 'GST is required';
    if (formData.stock === '' || Number(formData.stock) < 0) newErrors.stock = 'Stock must be 0 or greater';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Prevent duplicates by name or code (case insensitive)
    const isDuplicate = products.some(p => 
      (!editingProduct || p.id !== editingProduct.id) &&
      (
        (formData.code && safeText(p.code).toLowerCase() === safeText(formData.code).toLowerCase()) ||
        safeText(p.name).toLowerCase() === safeText(formData.name).toLowerCase()
      )
    );

    if (isDuplicate) {
      setErrors({ submit: 'A product with this name or code already exists.' });
      return;
    }

    setLoading(true);
    try {
      const productData = normalizeProduct({
        ...formData,
        id: editingProduct?.id,
        userId: user.id
      });

      if (editingProduct) {
        await updateUserData('products', productData, 'update');
        showSuccess('Product updated successfully!');
      } else {
        await setUserData('products', [productData]);
        showSuccess('Product added successfully!');
      }

      resetForm();
      await loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      setErrors({ submit: 'Failed to save product. Check your connection.' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      code: product.code || '',
      price: product.price.toString(),
      gst: product.gst.toString(),
      stock: product.stock.toString(),
      defaultQuantity: product.defaultQuantity.toString(),
      category: product.category,
      description: product.description || ''
    });
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Permanently delete this product? This action cannot be undone.')) {
      try {
        await updateUserData('products', { id: productId }, 'remove');
        showSuccess('Product deleted successfully!');
        await loadProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const handleQuickStockUpdate = async (product, change) => {
    try {
      const newStock = Math.max(0, (product.stock || 0) + change);
      await updateUserData('products', { ...product, stock: newStock }, 'update');
      showSuccess(`Stock updated to ${newStock}`);
      await loadProducts();
    } catch (error) {
      console.error('Stock update error:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', code: '', price: '', gst: '18',
      stock: '0', defaultQuantity: '1', category: 'general', description: ''
    });
    setEditingProduct(null);
    setErrors({});
    setShowAddForm(false);
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // Download a sample Excel template so users know the correct format
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Product Name': 'Sample Product 1',
        'Product Code': 'PROD-001',
        'Price': 250,
        'GST': 18,
        'Stock': 100,
        'Category': 'general'
      },
      {
        'Product Name': 'Sample Product 2',
        'Product Code': 'PROD-002',
        'Price': 500,
        'GST': 12,
        'Stock': 50,
        'Category': 'electronics'
      }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'product_import_template.xlsx');
  };

  const handleImportFile = async (file) => {
    if (!file) return;
    setErrors({});
    setImportRows([]);
    setImportSummary(null);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
      
      if (rows.length === 0) {
        setErrors({ submit: 'The file is empty or has no readable rows.' });
        return;
      }

      console.log("🚀 Import Started. Total Rows in File:", rows.length);

      // Smart fuzzy column finder — handles case, spaces, common variations
      const findValue = (row, keys) => {
        const rowKeys = Object.keys(row);
        const foundKey = rowKeys.find(k => {
          const normalizedK = k.toLowerCase().replace(/[\s_\-\.]/g, '');
          return keys.some(key => {
            const normalizedKey = key.toLowerCase().replace(/[\s_\-\.]/g, '');
            return normalizedK === normalizedKey || normalizedK.includes(normalizedKey);
          });
        });
        return foundKey ? String(row[foundKey]).trim() : '';
      };

      const parsedRows = rows.map((row, index) => {
        const name = findValue(row, ['Product Name', 'Name', 'Item Name', 'Item', 'Product', 'ProductName', 'naam', 'product']);
        const code = findValue(row, ['Product Code', 'Code', 'SKU', 'Item Code', 'ProductCode', 'sku', 'code', 'barcode']);
        const priceStr = findValue(row, ['Price', 'Rate', 'Unit Price', 'Base Price', 'MRP', 'price', 'rate', 'mrp', 'daam']);
        const gstStr = findValue(row, ['GST', 'GST %', 'GST Rate', 'Tax', 'Tax %', 'gst', 'tax']);
        const stockStr = findValue(row, ['Stock', 'Quantity', 'Qty', 'Available', 'stock', 'qty', 'quantity', 'matra']);
        const category = findValue(row, ['Category', 'Type', 'category', 'type', 'varg']) || 'general';
        const description = findValue(row, ['Description', 'Desc', 'Note', 'description']);

        // Skip entirely empty rows
        if (!name && !code && !priceStr && !stockStr) {
          return null;
        }

        const price = parseFloat(priceStr.replace(/[^0-9.]/g, '')) || 0;
        const gst = parseFloat(gstStr.replace(/[^0-9.]/g, '')) || 0;
        const stock = parseInt(stockStr.replace(/[^0-9]/g, '')) || 0;

        return {
          _rowIndex: index + 2, // 1-based + header row
          _hasError: !name, // Flag rows missing name
          name: name || 'Unnamed Product',
          code: code || `IMPORT-${Date.now()}-${index}`,
          category: category.toLowerCase().trim() || 'general',
          price,
          gst,
          stock,
          description,
          defaultQuantity: 1,
          createdAt: new Date().toISOString()
        };
      }).filter(Boolean);

      console.log("✅ Parsed Rows:", parsedRows.length);

      const duplicatesCount = parsedRows.filter(p =>
        products.some(e => {
          const codeMatch = p.code && e.code && 
            e.code.toString().toLowerCase().trim() === p.code.toString().toLowerCase().trim();
          const nameMatch = p.name && e.name && 
            e.name.toLowerCase().trim() === p.name.toLowerCase().trim();
          return codeMatch || nameMatch;
        })
      ).length;

      setImportRows(parsedRows);
      setImportSummary({
        total: rows.length,
        parsed: parsedRows.length,
        newItems: parsedRows.length - duplicatesCount,
        duplicates: duplicatesCount,
        failed: rows.length - parsedRows.length
      });

    } catch (error) {
      console.error('❌ Import error:', error);
      setErrors({ submit: `Failed to read file: ${error.message}. Please use a valid Excel (.xlsx, .xls) or CSV file.` });
    }
  };

  const importProducts = async () => {
    setLoading(true);
    console.log("📦 Starting Data Persistence...");
    
    try {
      // ✅ CRITICAL: Always fetch fresh products from backend before merging
      // Using stale React state causes data loss if state is empty/outdated
      const freshData = await getUserData('products');
      const currentProducts = (freshData || []).map(normalizeProduct);
      
      console.log(`📋 Fresh DB products loaded: ${currentProducts.length}`);
      
      const updatedProducts = [...currentProducts];
      const stats = {
        total: importRows.length,
        imported: 0,
        merged: 0,
        updated: 0,
        skipped: 0,
        failed: 0
      };

      for (const row of importRows) {
        const existingIdx = updatedProducts.findIndex(e => {
          const codeMatch = row.code && e.code && 
            e.code.toString().toLowerCase().trim() === row.code.toString().toLowerCase().trim();
          const nameMatch = row.name && e.name && 
            e.name.toLowerCase().trim() === row.name.toLowerCase().trim();
          return codeMatch || nameMatch;
        });

        if (existingIdx === -1) {
          // New product — not in DB, add it
          const newProduct = normalizeProduct({ 
            ...row, 
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            userId: user.id 
          });
          // Remove internal tracking fields before saving
          delete newProduct._rowIndex;
          delete newProduct._hasError;
          updatedProducts.push(newProduct);
          stats.imported++;
        } else {
          const existing = updatedProducts[existingIdx];

          if (duplicateMode === 'skip') {
            stats.skipped++;
            continue;
          }
          
          if (duplicateMode === 'merge') {
            updatedProducts[existingIdx] = normalizeProduct({ 
              ...existing, 
              stock: (Number(existing.stock) || 0) + (Number(row.stock) || 0) 
            });
            stats.merged++; 
          } else if (duplicateMode === 'update') {
            const updated = normalizeProduct({ 
              ...existing, 
              ...row,
              id: existing.id,
              userId: existing.userId
            });
            delete updated._rowIndex;
            delete updated._hasError;
            updatedProducts[existingIdx] = updated;
            stats.updated++;
          }
        }
      }

      console.log("🏁 Import Results:", stats);
      console.log(`💾 Saving ${updatedProducts.length} total products to DB...`);

      await setUserData('products', updatedProducts);
      
      showSuccess(`Import Complete: ${stats.imported} Added, ${stats.merged} Merged, ${stats.updated} Updated, ${stats.skipped} Skipped. Total: ${updatedProducts.length} products.`);
      
      setShowImportModal(false);
      setImportRows([]);
      setImportSummary(null);
      await loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('❌ Import save error:', error);
      setErrors({ submit: `Import failed: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return products;
    return products.filter(p => 
      p.name.toLowerCase().includes(term) || 
      p.code.toLowerCase().includes(term) || 
      p.category.toLowerCase().includes(term)
    );
  }, [products, searchTerm]);

  const totalStockValue = useMemo(() => {
    return products.reduce((sum, p) => sum + (p.stock * p.price * (1 + p.gst/100)), 0);
  }, [products]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header & Stats */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <Package className="text-blue-600" size={32} />
              Inventory Master
            </h1>
            <p className="text-slate-500 font-medium mt-1">Manage, track and optimize your global stock.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all"
            >
              <Upload size={18} /> Import
            </button>
            <button 
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
            >
              <Plus size={18} /> Add Product
            </button>
          </div>
        </div>

        {/* Global Inventory Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Products</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{products.length}</h3>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Items in Stock</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{products.reduce((s, p) => s + p.stock, 0).toLocaleString()}</h3>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Stock Value</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">Rs. {totalStockValue.toLocaleString(undefined, {maximumFractionDigits: 0})}</h3>
          </div>
        </div>

        {/* Search & Filter Bar */}
        {!showAddForm && (
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Search by product name, code or category..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all font-medium text-slate-700 shadow-sm"
              />
            </div>
            <button className="flex items-center gap-2 px-6 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all">
              <Filter size={20} /> Advanced Filter
            </button>
          </div>
        )}

        {/* Success/Error Toasts */}
        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <Check size={20} />
            <span className="font-bold">{successMessage}</span>
          </div>
        )}
        {errors.submit && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={20} />
            <span className="font-bold">{errors.submit}</span>
          </div>
        )}

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 md:p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">{editingProduct ? 'Update Product Details' : 'Onboard New Product'}</h2>
                <p className="text-slate-500 font-medium">Configure product, pricing and tax settings.</p>
              </div>
              <button onClick={resetForm} className="p-2.5 hover:bg-slate-200 rounded-xl transition-colors">
                <X size={24} className="text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Product Name *</label>
                  <input 
                    type="text" value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. TASKI R1 Bathroom Cleaner"
                    className={`w-full px-5 py-4 bg-slate-50 border ${errors.name ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50'} rounded-2xl outline-none transition-all font-bold text-slate-800`}
                  />
                  {errors.name && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Product Code *</label>
                  <input 
                    type="text" value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="e.g. TR1-5L"
                    className={`w-full px-5 py-4 bg-slate-50 border ${errors.code ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50'} rounded-2xl outline-none transition-all font-bold text-slate-800`}
                  />
                  {errors.code && <p className="text-[10px] font-bold text-red-500 ml-1">{errors.code}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Purchase Price (rs.) *</label>
                  <input 
                    type="number" value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    placeholder="0.00"
                    className={`w-full px-5 py-4 bg-slate-50 border ${errors.price ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50'} rounded-2xl outline-none transition-all font-bold text-slate-800`}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">GST Percentage (%)</label>
                  <select 
                    value={formData.gst}
                    onChange={(e) => setFormData({...formData, gst: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 rounded-2xl outline-none transition-all font-bold text-slate-800"
                  >
                    <option value="0">0% (GST Exempt)</option>
                    <option value="5">5% (Essential)</option>
                    <option value="12">12% (Standard)</option>
                    <option value="18">18% (Standard High)</option>
                    <option value="28">28% (Luxury)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Initial Stock Quantity</label>
                  <input 
                    type="number" value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 rounded-2xl outline-none transition-all font-bold text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Product Category</label>
                  <input 
                    type="text" value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    placeholder="e.g. Hygiene, Chemicals, Tools"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 rounded-2xl outline-none transition-all font-bold text-slate-800"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-slate-100">
                <button type="button" onClick={resetForm} className="px-8 py-4 text-slate-500 font-bold hover:text-slate-700 transition-colors">Discard</button>
                <button type="submit" disabled={loading} className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center gap-3">
                  {loading ? <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin"></div> : <Save size={20} />}
                  {editingProduct ? 'Confirm Update' : 'Initialize Product'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Products Table */}
        {!showAddForm && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            {loading ? (
              <div className="p-20 flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-blue-600/10 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-slate-400 font-bold animate-pulse">Syncing Inventory Data...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-20 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Package size={40} className="text-slate-200" />
                </div>
                <h3 className="text-xl font-black text-slate-900">Zero Inventory Match</h3>
                <p className="text-slate-500 font-medium max-w-sm mx-auto mt-2">We couldn't find any products matching your current filters or search terms.</p>
                <button onClick={() => setSearchTerm('')} className="mt-6 text-blue-600 font-bold hover:underline">Clear Search</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Information</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Price</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">GST</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock Health</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Stock Value</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredProducts.map((product) => {
                      const isLowStock = product.stock <= 10 && product.stock > 0;
                      const isOutOfStock = product.stock === 0;
                      const value = product.stock * product.price * (1 + product.gst/100);

                      return (
                        <tr key={product.id} className="group hover:bg-slate-50/30 transition-all">
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black ${isOutOfStock ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-600'}`}>
                                {product.name.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{product.name}</p>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">{product.code}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded-lg">
                              {product.category}
                            </span>
                          </td>
                          <td className="px-6 py-5">
                            <p className="text-sm font-bold text-slate-900 font-mono">Rs. {product.price.toLocaleString()}</p>
                          </td>
                          <td className="px-6 py-5 text-center">
                            <p className="text-xs font-black text-slate-500">{product.gst}%</p>
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center justify-between gap-4">
                                <span className={`text-xs font-black ${isOutOfStock ? 'text-red-600' : isLowStock ? 'text-orange-600' : 'text-emerald-600'}`}>
                                  {product.stock} Units
                                </span>
                                <span className="text-[10px] font-bold text-slate-300">Target: 100</span>
                              </div>
                              <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all duration-1000 ${isOutOfStock ? 'bg-red-500' : isLowStock ? 'bg-orange-500' : 'bg-emerald-500'}`} 
                                  style={{ width: `${Math.min(100, (product.stock / 100) * 100)}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <p className="text-sm font-black text-slate-900 font-mono">Rs. {value.toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">incl. GST</p>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                              <button 
                                onClick={() => handleQuickStockUpdate(product, 10)}
                                className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                title="Add 10 Units"
                              >
                                <ArrowUpRight size={18} />
                              </button>
                              <button 
                                onClick={() => handleEdit(product)}
                                className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                              >
                                <Edit2 size={18} />
                              </button>
                              <button 
                                onClick={() => handleDelete(product.id)}
                                className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Import Modal */}
        {showImportModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-300">
              {/* Header */}
              <div className="p-8 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Bulk Product Import</h2>
                  <p className="text-slate-500 font-medium">Upload Excel/CSV to populate your catalog.</p>
                </div>
                <button onClick={() => { setShowImportModal(false); setImportRows([]); setImportSummary(null); }} className="p-2 hover:bg-slate-100 rounded-full">
                  <X size={24} className="text-slate-400" />
                </button>
              </div>

              <div className="p-8 space-y-6">
                {/* Step 1: Download Template */}
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <p className="font-black text-blue-900 text-sm">Step 1: Download Template (Recommended)</p>
                    <p className="text-blue-600 text-xs font-medium mt-1">
                      Required columns: <span className="font-black">Product Name, Product Code, Price, GST, Stock, Category</span>
                    </p>
                    <p className="text-blue-500 text-xs mt-1">
                      Also works with: Name, SKU, Rate, Quantity, Tax, Type — any combination
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadTemplate}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all whitespace-nowrap flex-shrink-0"
                  >
                    <Download size={16} /> Download Template
                  </button>
                </div>

                {/* Step 2: Upload File */}
                <div>
                  <p className="font-black text-slate-700 text-sm mb-3">Step 2: Upload Your Excel / CSV File</p>
                  <label className="block border-4 border-dashed border-slate-200 rounded-2xl p-8 text-center cursor-pointer hover:bg-blue-50/50 hover:border-blue-300 transition-all group">
                    <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                      <Upload size={28} />
                    </div>
                    <p className="text-base font-black text-slate-900">Click to select file or drag & drop</p>
                    <p className="text-slate-400 font-medium text-sm mt-1">Supports .xlsx, .xls and .csv</p>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleImportFile(e.target.files[0]);
                        e.target.value = ''; // Allow re-upload of same file
                      }}
                    />
                  </label>
                </div>

                {/* Error display */}
                {errors.submit && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl flex items-center gap-3">
                    <AlertCircle size={20} className="flex-shrink-0" />
                    <span className="font-bold text-sm">{errors.submit}</span>
                  </div>
                )}

                {/* Step 3: Set Duplicate Policy */}
                {importRows.length > 0 && (
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                    <div className="flex items-center gap-3 text-slate-600 font-bold text-sm">
                      <Info size={20} className="text-blue-500 flex-shrink-0" />
                      <div>
                        <p>Duplicate Handling Policy</p>
                        <p className="text-slate-400 text-xs font-medium">How to handle products that already exist</p>
                      </div>
                    </div>
                    <select
                      value={duplicateMode}
                      onChange={(e) => setDuplicateMode(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 font-black text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    >
                      <option value="merge">➕ Merge Stock (add quantities)</option>
                      <option value="update">🔄 Update Details (overwrite)</option>
                      <option value="skip">⏭️ Skip Duplicates (ignore)</option>
                    </select>
                  </div>
                )}

                {/* Import Summary Stats */}
                {importSummary && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1">File Rows</p>
                      <p className="text-2xl font-black text-slate-800">{importSummary.total}</p>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-center">
                      <p className="text-[10px] font-black text-emerald-400 uppercase mb-1">New Products</p>
                      <p className="text-2xl font-black text-emerald-800">{importSummary.newItems}</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 p-4 rounded-2xl text-center">
                      <p className="text-[10px] font-black text-orange-400 uppercase mb-1">Duplicates</p>
                      <p className="text-2xl font-black text-orange-800">{importSummary.duplicates}</p>
                    </div>
                    <div className="bg-red-50 border border-red-200 p-4 rounded-2xl text-center">
                      <p className="text-[10px] font-black text-red-400 uppercase mb-1">Skipped</p>
                      <p className="text-2xl font-black text-red-800">{importSummary.failed}</p>
                    </div>
                  </div>
                )}

                {/* Data Preview Table */}
                {importRows.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-black text-slate-800 text-sm">
                        Preview: {importRows.length} rows parsed
                        {importRows.some(r => r._hasError) && (
                          <span className="ml-2 text-red-500 text-xs font-bold">
                            ⚠ {importRows.filter(r => r._hasError).length} rows have missing product name
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="border border-slate-200 rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto max-h-64">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-slate-900 text-white">
                              <th className="px-3 py-2.5 text-left font-black text-[10px] uppercase tracking-wide">#</th>
                              <th className="px-3 py-2.5 text-left font-black text-[10px] uppercase tracking-wide">Product Name</th>
                              <th className="px-3 py-2.5 text-left font-black text-[10px] uppercase tracking-wide">Code</th>
                              <th className="px-3 py-2.5 text-right font-black text-[10px] uppercase tracking-wide">Price</th>
                              <th className="px-3 py-2.5 text-center font-black text-[10px] uppercase tracking-wide">GST</th>
                              <th className="px-3 py-2.5 text-center font-black text-[10px] uppercase tracking-wide">Stock</th>
                              <th className="px-3 py-2.5 text-center font-black text-[10px] uppercase tracking-wide">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {importRows.slice(0, 50).map((row, i) => {
                              const isDuplicate = products.some(e => {
                                const codeMatch = row.code && e.code &&
                                  e.code.toString().toLowerCase().trim() === row.code.toString().toLowerCase().trim();
                                const nameMatch = row.name && e.name &&
                                  e.name.toLowerCase().trim() === row.name.toLowerCase().trim();
                                return codeMatch || nameMatch;
                              });
                              return (
                                <tr key={i} className={`${row._hasError ? 'bg-red-50' : isDuplicate ? 'bg-orange-50' : 'hover:bg-slate-50'} transition-colors`}>
                                  <td className="px-3 py-2 font-mono text-slate-400">{row._rowIndex || i + 2}</td>
                                  <td className="px-3 py-2 font-bold text-slate-800">{row.name}</td>
                                  <td className="px-3 py-2 font-mono text-slate-500">{row.code}</td>
                                  <td className="px-3 py-2 text-right font-bold text-slate-700">₹{row.price}</td>
                                  <td className="px-3 py-2 text-center text-slate-500">{row.gst}%</td>
                                  <td className="px-3 py-2 text-center font-bold text-slate-700">{row.stock}</td>
                                  <td className="px-3 py-2 text-center">
                                    {row._hasError ? (
                                      <span className="text-red-600 text-[10px] font-black bg-red-100 px-1.5 py-0.5 rounded">Missing Name</span>
                                    ) : isDuplicate ? (
                                      <span className="text-orange-600 text-[10px] font-black bg-orange-100 px-1.5 py-0.5 rounded">Duplicate</span>
                                    ) : (
                                      <span className="text-emerald-600 text-[10px] font-black bg-emerald-100 px-1.5 py-0.5 rounded">New ✓</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        {importRows.length > 50 && (
                          <p className="text-center text-xs text-slate-400 font-bold py-2 bg-slate-50">
                            Showing first 50 rows. All {importRows.length} will be imported.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Footer */}
              <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between gap-4 sticky bottom-0">
                <button
                  onClick={() => { setShowImportModal(false); setImportRows([]); setImportSummary(null); }}
                  className="px-6 py-3 text-slate-500 font-bold hover:text-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  disabled={importRows.length === 0 || loading}
                  onClick={importProducts}
                  className="px-10 py-3 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Importing...
                    </>
                  ) : (
                    <>
                      <Check size={18} />
                      Import {importRows.length > 0 ? `${importRows.length} Products` : 'Products'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


export default Products;
