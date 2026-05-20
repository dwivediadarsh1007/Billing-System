const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const { verifyToken } = require('../middlewares/auth.middleware');

// GET /api/invoices
router.get('/', verifyToken, async (req, res) => {
  try {
    const invoices = await Invoice.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json({ success: true, invoices });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching invoices.' });
  }
});

// POST /api/invoices
router.post('/', verifyToken, async (req, res) => {
  try {
    const invoiceData = { ...req.body, userId: req.user.userId, status: req.body.status || 'draft' };
    const items = Array.isArray(invoiceData.items) ? invoiceData.items : [];

    // Stock validation
    const stockIssues = [];
    for (const item of items) {
      if (!item.id) continue;
      const product = await Product.findOne({ _id: item.id, userId: req.user.userId }).catch(() => null);
      if (product && (product.stock || 0) < (item.quantity || 0)) {
        stockIssues.push({
          productName: product.name,
          availableStock: product.stock || 0,
          requestedQuantity: item.quantity || 0,
        });
      }
    }

    if (stockIssues.length > 0) {
      return res.status(400).json({ success: false, message: 'Insufficient stock.', stockIssues });
    }

    const invoice = await Invoice.create(invoiceData);

    // Deduct stock and record history
    for (const item of items) {
      if (!item.id) continue;
      const product = await Product.findOne({ _id: item.id, userId: req.user.userId }).catch(() => null);
      if (!product) continue;

      const soldQty = parseInt(item.quantity) || 0;
      product.stock = Math.max(0, (product.stock || 0) - soldQty);
      product.lastUpdated = new Date();
      await product.save();

      await StockHistory.create({
        userId: req.user.userId,
        productId: product._id.toString(),
        productName: product.name,
        type: 'sale',
        invoiceId: invoice._id.toString(),
        invoiceNumber: invoice.invoice?.number || '',
        quantityAdded: 0,
        quantitySold: soldQty,
        remainingStock: product.stock,
        date: new Date(),
      });
    }

    res.json({ success: true, message: 'Invoice saved successfully!', invoice });
  } catch (error) {
    console.error('Save invoice error:', error);
    res.status(500).json({ success: false, message: 'Error saving invoice.' });
  }
});

// PUT /api/invoices/:id
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: { ...req.body, updatedAt: new Date() } },
      { new: true }
    );
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    res.json({ success: true, message: 'Invoice updated successfully!', invoice });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating invoice.' });
  }
});

// DELETE /api/invoices/:id
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    await Invoice.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    res.json({ success: true, message: 'Invoice deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting invoice.' });
  }
});

module.exports = router;
