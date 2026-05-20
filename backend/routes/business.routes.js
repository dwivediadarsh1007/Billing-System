const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { verifyToken } = require('../middlewares/auth.middleware');

// GET /api/business
router.get('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const businessInfo = user.businessInfo || {
      name: user.shopName,
      shopName: user.shopName,
      ownerName: user.ownerName,
      address: '',
      gstin: '',
      phone: user.phone || '',
      email: user.email,
      businessLogo: '',
      bank: { bankName: '', accountHolderName: '', accountNumber: '', ifsc: '' },
    };

    res.json({ success: true, businessInfo });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching business info.' });
  }
});

// POST /api/business
router.post('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    user.businessInfo = {
      name: req.body.name || req.body.shopName || user.shopName,
      shopName: req.body.shopName || req.body.name || user.shopName,
      ownerName: req.body.ownerName || user.ownerName || '',
      address: req.body.address || '',
      gstin: req.body.gstin || '',
      pan: req.body.pan || '',
      phone: req.body.phone || '',
      email: req.body.email || user.email,
      businessLogo: req.body.businessLogo || user.businessInfo?.businessLogo || '',
      bank: {
        bankName: req.body.bank?.bankName || '',
        accountHolderName: req.body.bank?.accountHolderName || '',
        accountNumber: req.body.bank?.accountNumber || '',
        ifsc: req.body.bank?.ifsc || '',
      },
    };

    await user.save();
    res.json({ success: true, message: 'Business info saved successfully.', businessInfo: user.businessInfo });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error saving business info.' });
  }
});

module.exports = router;
