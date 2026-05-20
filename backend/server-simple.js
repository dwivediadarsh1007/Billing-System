require('dotenv').config();
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple file-based database
const DB_FILE = path.join(__dirname, 'database.json');

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'logo-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Initialize database file
async function initDatabase() {
  try {
    await fs.access(DB_FILE);
  } catch (error) {
    // File doesn't exist, create empty database
    const emptyDb = {
      users: [],
      products: [],
      customers: [],
      invoices: [],
      stockHistory: [],
      subscriptions: [],
      adminLogs: []
    };
    await fs.writeFile(DB_FILE, JSON.stringify(emptyDb, null, 2));
    console.log('Database file created');
  }
}

// Read database
async function readDatabase() {
  try {
    const data = await fs.readFile(DB_FILE, 'utf8');
    const db = JSON.parse(data);
    return {
      users: db.users || [],
      products: db.products || [],
      customers: db.customers || [],
      invoices: db.invoices || [],
      stockHistory: db.stockHistory || [],
      subscriptions: db.subscriptions || [],
      adminLogs: db.adminLogs || []
    };
  } catch (error) {
    console.error('Error reading database:', error);
    return { users: [], products: [], customers: [], invoices: [], stockHistory: [], subscriptions: [], adminLogs: [] };
  }
}

// Write to database
async function writeDatabase(data) {
  try {
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing database:', error);
  }
}

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Initialize database on startup
initDatabase();

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running!',
    timestamp: new Date().toISOString()
  });
});

// Register User
app.post('/api/register', async (req, res) => {
  try {
    const { shopName, ownerName, email, phone, password } = req.body;
    const db = await readDatabase();

    // Check if user already exists
    const existingUser = db.users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'An account with this email already exists. Please use a different email or try logging in.' 
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      shopName,
      ownerName,
      email,
      phone: phone || '',
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      businessInfo: {
        name: shopName,
        address: '',
        gstin: '',
        phone: phone || '',
        email: email,
        bank: {
          bankName: '',
          accountNumber: '',
          ifsc: ''
        }
      },
      settings: {
        currency: 'INR',
        darkMode: false,
        businessLogo: null
      }
    };

    db.users.push(newUser);
    await writeDatabase(db);

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: newUser.id,
        shopName: newUser.shopName,
        ownerName: newUser.ownerName,
        email: newUser.email,
        phone: newUser.phone
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.'
    });
  }
});

// Login User
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = await readDatabase();

    // Find user
    const user = db.users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password. Please check your credentials and try again.'
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password. Please check your credentials and try again.'
      });
    }

    // Update last login
    user.lastLogin = new Date().toISOString();
    await writeDatabase(db);

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        shopName: user.shopName,
        ownerName: user.ownerName,
        email: user.email,
        phone: user.phone || ''
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again.'
    });
  }
});

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token.'
    });
  }
};

// Get User Products
app.get('/api/products', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const products = db.products.filter(product => product.userId === req.user.userId);
    res.json({
      success: true,
      products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products.'
    });
  }
});

// Shared handler for product save/update (single or bulk)
const handleProductSave = async (req, res) => {
  try {
    const db = await readDatabase();
    const productsToProcess = Array.isArray(req.body) ? req.body : [req.body];
    
    productsToProcess.forEach(productData => {
      const data = { 
        ...productData, 
        userId: req.user.userId,
        stock: productData.stock !== undefined ? parseInt(productData.stock) || 0 : 0
      };
      
      if (data.id) {
        // Update existing product
        const index = db.products.findIndex(p => p.id === data.id && p.userId === req.user.userId);
        if (index !== -1) {
          if (productData.stock === undefined) {
            data.stock = db.products[index].stock || 0;
          }
          db.products[index] = { ...db.products[index], ...data };
        } else {
          data.createdAt = data.createdAt || new Date().toISOString();
          db.products.push(data);
        }
      } else {
        // Create new product
        data.id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
        data.createdAt = new Date().toISOString();
        db.products.push(data);
      }
    });

    await writeDatabase(db);

    res.json({
      success: true,
      message: productsToProcess.length > 1 
        ? `${productsToProcess.length} products processed successfully!` 
        : 'Product saved successfully!'
    });
  } catch (error) {
    console.error('Save product error:', error);
    res.status(500).json({ success: false, message: 'Error saving product.' });
  }
};

// Save/Update Product (Primary)
app.post('/api/products', verifyToken, handleProductSave);

// Bulk Save/Update Products (Alias for compatibility)
app.post('/api/products/bulk', verifyToken, handleProductSave);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date() });
});

// Update Stock
app.put('/api/products/:id/stock', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const { quantity } = req.body;
    
    if (quantity === undefined || isNaN(quantity)) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity is required.'
      });
    }
    
    const productIndex = db.products.findIndex(p => p.id === req.params.id && p.userId === req.user.userId);
    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }
    
    const quantityChange = parseInt(quantity);
    const previousStock = db.products[productIndex].stock || 0;
    const nextStock = Math.max(0, previousStock + quantityChange);

    db.products[productIndex].stock = nextStock;
    db.products[productIndex].lastUpdated = new Date().toISOString();
    db.stockHistory.push({
      id: Date.now().toString(),
      userId: req.user.userId,
      productId: db.products[productIndex].id,
      productName: db.products[productIndex].name,
      type: quantityChange >= 0 ? 'manual_add' : 'manual_reduce',
      quantityAdded: quantityChange > 0 ? quantityChange : 0,
      quantitySold: quantityChange < 0 ? Math.abs(quantityChange) : 0,
      remainingStock: nextStock,
      date: new Date().toISOString()
    });
    
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Stock updated successfully!',
      newStock: db.products[productIndex].stock
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating stock.'
    });
  }
});

// Delete Product
app.delete('/api/products/:id', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    db.products = db.products.filter(p => !(p.id === req.params.id && p.userId === req.user.userId));
    
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Product deleted successfully!'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product.'
    });
  }
});

// Get User Customers
app.get('/api/customers', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const customers = db.customers.filter(customer => customer.userId === req.user.userId);
    res.json({
      success: true,
      customers
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching customers.'
    });
  }
});

// Save Customer
app.post('/api/customers', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const customerData = { ...req.body, userId: req.user.userId };
    customerData.id = Date.now().toString();
    customerData.createdAt = new Date().toISOString();
    
    db.customers.push(customerData);
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Customer saved successfully!',
      customer: customerData
    });
  } catch (error) {
    console.error('Save customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving customer.'
    });
  }
});

// Update Customer
app.put('/api/customers/:id', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const index = db.customers.findIndex(c => c.id === req.params.id && c.userId === req.user.userId);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.'
      });
    }

    db.customers[index] = { ...db.customers[index], ...req.body };
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Customer updated successfully!',
      customer: db.customers[index]
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating customer.'
    });
  }
});

// Delete Customer
app.delete('/api/customers/:id', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    db.customers = db.customers.filter(c => !(c.id === req.params.id && c.userId === req.user.userId));
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Customer deleted successfully!'
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting customer.'
    });
  }
});

// Get User Business Info
app.get('/api/business', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const user = db.users.find(u => u.id === req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Get business info from user data or return defaults
    const businessInfo = user.businessInfo || {
      name: user.shopName || '',
      address: '',
      gstin: '',
      phone: '',
      email: user.email || '',
      bank: {
        bankName: '',
        accountNumber: '',
        ifsc: ''
      }
    };

    res.json({
      success: true,
      businessInfo
    });
  } catch (error) {
    console.error('Get business info error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching business info.'
    });
  }
});

// Save User Business Info
app.post('/api/business', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const user = db.users.find(u => u.id === req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Update user business info
    user.businessInfo = {
      name: req.body.name || req.body.shopName || user.shopName,
      shopName: req.body.shopName || req.body.name || user.shopName,
      ownerName: req.body.ownerName || user.ownerName || '',
      address: req.body.address || '',
      gstin: req.body.gstin || '',
      phone: req.body.phone || '',
      email: req.body.email || user.email,
      businessLogo: req.body.businessLogo || user.businessInfo?.businessLogo || '',
      bank: {
        bankName: req.body.bank?.bankName || '',
        accountHolderName: req.body.bank?.accountHolderName || '',
        accountNumber: req.body.bank?.accountNumber || '',
        ifsc: req.body.bank?.ifsc || ''
      }
    };
    
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Business info saved successfully.',
      businessInfo: user.businessInfo
    });
  } catch (error) {
    console.error('Save business info error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving business info.'
    });
  }
});

// Get User Settings
app.get('/api/settings', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const user = db.users.find(u => u.id === req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    const settings = user.settings || {
      currency: '₹',
      darkMode: false,
      businessLogo: null
    };

    res.json({
      success: true,
      settings
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings.'
    });
  }
});

// Save User Settings
app.post('/api/settings', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const user = db.users.find(u => u.id === req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Update user settings
    user.settings = { ...user.settings, ...req.body };
    
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Settings saved successfully.',
      settings: user.settings
    });
  } catch (error) {
    console.error('Save settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving settings.'
    });
  }
});

// Upload Business Logo
app.post('/api/upload-logo', verifyToken, upload.single('logo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded.'
      });
    }

    const db = await readDatabase();
    const user = db.users.find(u => u.id === req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Update user settings with logo path
    if (!user.settings) {
      user.settings = {};
    }
    user.settings.businessLogo = `/uploads/${req.file.filename}`;
    
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Logo uploaded successfully.',
      logoUrl: user.settings.businessLogo
    });
  } catch (error) {
    console.error('Logo upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading logo.'
    });
  }
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Invoice Management Endpoints

// Get User Invoices
app.get('/api/invoices', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const invoices = db.invoices ? db.invoices.filter(invoice => invoice.userId === req.user.userId) : [];
    res.json({
      success: true,
      invoices
    });
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching invoices.'
    });
  }
});

// Save Invoice
app.post('/api/invoices', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const invoiceData = {
      ...req.body,
      userId: req.user.userId,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      status: 'draft'
    };
    
    const stockIssues = [];
    const invoiceItems = Array.isArray(invoiceData.items) ? invoiceData.items : [];

    invoiceItems.forEach(item => {
      const product = db.products.find(p => p.id === item.id && p.userId === req.user.userId);
      if (product && (product.stock || 0) < (item.quantity || 0)) {
        stockIssues.push({
          productName: product.name,
          availableStock: product.stock || 0,
          requestedQuantity: item.quantity || 0
        });
      }
    });

    if (stockIssues.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock for one or more products.',
        stockIssues
      });
    }

    invoiceItems.forEach(item => {
      const productIndex = db.products.findIndex(p => p.id === item.id && p.userId === req.user.userId);
      if (productIndex !== -1) {
        const product = db.products[productIndex];
        const soldQuantity = parseInt(item.quantity) || 0;
        product.stock = Math.max(0, (product.stock || 0) - soldQuantity);
        product.lastUpdated = new Date().toISOString();

        db.stockHistory.push({
          id: `${Date.now()}-${product.id}`,
          userId: req.user.userId,
          productId: product.id,
          productName: product.name,
          type: 'sale',
          invoiceId: invoiceData.id,
          invoiceNumber: invoiceData.invoice?.number || '',
          quantityAdded: 0,
          quantitySold: soldQuantity,
          remainingStock: product.stock,
          date: new Date().toISOString()
        });
      }
    });
    
    db.invoices.push(invoiceData);
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Invoice saved successfully!',
      invoice: invoiceData
    });
  } catch (error) {
    console.error('Save invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving invoice.'
    });
  }
});

app.get('/api/stock-history', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const stockHistory = db.stockHistory.filter(entry => entry.userId === req.user.userId);
    res.json({ success: true, stockHistory });
  } catch (error) {
    console.error('Get stock history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stock history.'
    });
  }
});

app.post('/api/stock-history', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const stockEntry = {
      ...req.body,
      id: req.body.id || Date.now().toString(),
      userId: req.user.userId,
      date: req.body.date || new Date().toISOString()
    };

    db.stockHistory.push(stockEntry);
    await writeDatabase(db);
    res.json({ success: true, stockEntry });
  } catch (error) {
    console.error('Save stock history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving stock history.'
    });
  }
});

// Update Invoice
app.put('/api/invoices/:id', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    const index = db.invoices.findIndex(i => i.id === req.params.id && i.userId === req.user.userId);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found.'
      });
    }

    db.invoices[index] = { ...db.invoices[index], ...req.body, updatedAt: new Date().toISOString() };
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Invoice updated successfully!',
      invoice: db.invoices[index]
    });
  } catch (error) {
    console.error('Update invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating invoice.'
    });
  }
});

// Delete Invoice
app.delete('/api/invoices/:id', verifyToken, async (req, res) => {
  try {
    const db = await readDatabase();
    db.invoices = db.invoices.filter(i => !(i.id === req.params.id && i.userId === req.user.userId));
    await writeDatabase(db);
    
    res.json({
      success: true,
      message: 'Invoice deleted successfully!'
    });
  } catch (error) {
    console.error('Delete invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting invoice.'
    });
  }
});

// ==========================================
// SUPER ADMIN ENDPOINTS
// ==========================================

const ADMIN_CREDENTIALS = {
  email: 'admin@invoicepro.com',
  password: 'admin' // In production, hash this and use .env
};

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      const token = jwt.sign({ role: 'superadmin', email }, JWT_SECRET, { expiresIn: '1d' });
      return res.json({ success: true, token, user: { email, role: 'superadmin', name: 'Super Admin' } });
    }
    return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin Middleware
const verifyAdminToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ success: false, message: 'Access denied' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'superadmin') throw new Error('Not an admin');
    req.admin = decoded;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid admin token' });
  }
};

// Admin Fetch All Data
app.get('/api/admin/data', verifyAdminToken, async (req, res) => {
  try {
    const db = await readDatabase();
    // Return sanitized database without sensitive passwords
    const sanitizedUsers = db.users.map(({ password, ...u }) => u);
    res.json({
      success: true,
      data: {
        ...db,
        users: sanitizedUsers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Database: File-based (database.json)`);
  console.log(`🔐 JWT Secret: ${JWT_SECRET.substring(0, 10)}...`);
  console.log(`🌐 CORS: Enabled for all origins`);
  console.log(`\n✅ Backend is ready! Frontend can now connect.`);
});
