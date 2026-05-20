const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Invoice = require('../models/Invoice');
const { verifyAdmin } = require('../middlewares/auth.middleware');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@invoicepro.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// POST /api/admin/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = jwt.sign({ role: 'superadmin', email }, JWT_SECRET, { expiresIn: '1d' });
      return res.json({ success: true, token, user: { email, role: 'superadmin', name: 'Super Admin' } });
    }
    return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/admin/data  — aggregated platform data
router.get('/data', verifyAdmin, async (req, res) => {
  try {
    const [users, products, customers, invoices] = await Promise.all([
      User.find({}, '-password').lean(),
      Product.find({}).lean(),
      Customer.find({}).lean(),
      Invoice.find({}).lean(),
    ]);

    // Aggregate revenue per user
    const revenueByUser = invoices.reduce((acc, inv) => {
      const uid = inv.userId.toString();
      acc[uid] = (acc[uid] || 0) + (inv.grandTotal || 0);
      return acc;
    }, {});

    const enrichedUsers = users.map(u => ({
      ...u,
      id: u._id.toString(),
      totalRevenue: revenueByUser[u._id.toString()] || 0,
      productCount: products.filter(p => p.userId?.toString() === u._id.toString()).length,
      invoiceCount: invoices.filter(i => i.userId?.toString() === u._id.toString()).length,
    }));

    res.json({
      success: true,
      data: {
        users: enrichedUsers,
        products,
        customers,
        invoices,
        stats: {
          totalUsers: users.length,
          totalProducts: products.length,
          totalCustomers: customers.length,
          totalInvoices: invoices.length,
          totalRevenue: Object.values(revenueByUser).reduce((a, b) => a + b, 0),
        },
      },
    });
  } catch (error) {
    console.error('Admin data error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
