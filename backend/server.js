require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Connect to MongoDB ───────────────────────────────────────
connectDB();

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files (logos, etc.)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Routes ──────────────────────────────────────────────────
app.use('/api', require('./routes/auth.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/customers', require('./routes/customer.routes'));
app.use('/api/invoices', require('./routes/invoice.routes'));
app.use('/api/stock-history', require('./routes/stockHistory.routes'));
app.use('/api/business', require('./routes/business.routes'));
app.use('/api/settings', require('./routes/settings.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

// Alias: /api/upload-logo → handled inside settings.routes
app.use('/api', require('./routes/settings.routes'));

// ─── Health Check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running!',
    database: 'MongoDB',
    timestamp: new Date().toISOString(),
  });
});

// ─── Global Error Handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, message: err.message || 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📦 Database: MongoDB (Mongoose)`);
  console.log(`🌐 CORS: Enabled`);
  console.log(`\n✅ Invoice Pro API is ready!`);
});
