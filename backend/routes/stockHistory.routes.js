const express = require('express');
const router = express.Router();
const StockHistory = require('../models/StockHistory');
const { verifyToken } = require('../middlewares/auth.middleware');

// GET /api/stock-history
router.get('/', verifyToken, async (req, res) => {
  try {
    const stockHistory = await StockHistory.find({ userId: req.user.userId }).sort({ date: -1 });
    res.json({ success: true, stockHistory });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching stock history.' });
  }
});

// POST /api/stock-history
router.post('/', verifyToken, async (req, res) => {
  try {
    const entry = await StockHistory.create({
      ...req.body,
      userId: req.user.userId,
      date: req.body.date || new Date(),
    });
    res.json({ success: true, stockEntry: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error saving stock history.' });
  }
});

module.exports = router;
