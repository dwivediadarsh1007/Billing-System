const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const { verifyToken } = require('../middlewares/auth.middleware');

// GET /api/customers
router.get('/', verifyToken, async (req, res) => {
  try {
    const customers = await Customer.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json({ success: true, customers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching customers.' });
  }
});

// POST /api/customers
router.post('/', verifyToken, async (req, res) => {
  try {
    const customer = await Customer.create({ ...req.body, userId: req.user.userId });
    res.json({ success: true, message: 'Customer saved successfully!', customer });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error saving customer.' });
  }
});

// PUT /api/customers/:id
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: req.body },
      { new: true }
    );
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });
    res.json({ success: true, message: 'Customer updated successfully!', customer });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating customer.' });
  }
});

// DELETE /api/customers/:id
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    await Customer.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    res.json({ success: true, message: 'Customer deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting customer.' });
  }
});

module.exports = router;
