const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const { verifyToken } = require('../middlewares/auth.middleware');

// Helper: serialize product for frontend (ensure id field)
const serializeProduct = (doc) => {
  const obj = doc.toObject ? doc.toObject({ virtuals: true }) : doc;
  return obj;
};

// GET /api/products
router.get('/', verifyToken, async (req, res) => {
  try {
    const products = await Product.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json({ success: true, products: products.map(serializeProduct) });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Error fetching products.' });
  }
});

// POST /api/products  —  handles both single product and bulk array
router.post('/', verifyToken, async (req, res) => {
  try {
    const productsToProcess = Array.isArray(req.body) ? req.body : [req.body];

    const results = await Promise.all(
      productsToProcess.map(async (productData) => {
        const { _id, id, _rowIndex, _hasError, ...data } = productData;
        const lookupId = _id || id;

        const fields = {
          userId: req.user.userId,
          name: data.name || 'Unnamed Product',
          code: data.code || '',
          category: (data.category || 'general').toLowerCase().trim(),
          description: data.description || '',
          price: parseFloat(data.price) || 0,
          gst: parseFloat(data.gst) || 0,
          stock: parseInt(data.stock) || 0,
          defaultQuantity: parseInt(data.defaultQuantity) || 1,
          lastUpdated: new Date(),
        };

        // Try to find by Mongo _id first, then by code, then by name
        let existing = null;
        if (lookupId && lookupId.length === 24) {
          existing = await Product.findOne({ _id: lookupId, userId: req.user.userId });
        }
        if (!existing && data.code) {
          existing = await Product.findOne({ code: data.code, userId: req.user.userId });
        }

        if (existing) {
          Object.assign(existing, fields);
          if (data.stock !== undefined) existing.stock = parseInt(data.stock) || 0;
          await existing.save();
          return existing;
        } else {
          return await Product.create(fields);
        }
      })
    );

    res.json({
      success: true,
      message: results.length > 1 ? `${results.length} products processed successfully!` : 'Product saved successfully!',
    });
  } catch (error) {
    console.error('Save product error:', error);
    res.status(500).json({ success: false, message: 'Error saving product.' });
  }
});

// PUT /api/products/:id/stock
router.put('/:id/stock', verifyToken, async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity === undefined || isNaN(quantity)) {
      return res.status(400).json({ success: false, message: 'Valid quantity is required.' });
    }

    const product = await Product.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const quantityChange = parseInt(quantity);
    const previousStock = product.stock || 0;
    product.stock = Math.max(0, previousStock + quantityChange);
    product.lastUpdated = new Date();
    await product.save();

    await StockHistory.create({
      userId: req.user.userId,
      productId: product._id.toString(),
      productName: product.name,
      type: quantityChange >= 0 ? 'manual_add' : 'manual_reduce',
      quantityAdded: quantityChange > 0 ? quantityChange : 0,
      quantitySold: quantityChange < 0 ? Math.abs(quantityChange) : 0,
      remainingStock: product.stock,
      date: new Date(),
    });

    res.json({ success: true, message: 'Stock updated successfully!', newStock: product.stock });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({ success: false, message: 'Error updating stock.' });
  }
});

// DELETE /api/products/:id
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    await Product.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    res.json({ success: true, message: 'Product deleted successfully!' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Error deleting product.' });
  }
});

// Alias: POST /api/products/bulk
router.post('/bulk', verifyToken, (req, res, next) => {
  next(); // handled by the POST / route above via app mount
});

module.exports = router;
