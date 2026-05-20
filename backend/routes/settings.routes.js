const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const User = require('../models/User');
const { verifyToken } = require('../middlewares/auth.middleware');

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'logo-' + uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed!'), false);
  },
});

// GET /api/settings
router.get('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const settings = user.settings || { currency: '₹', darkMode: false, businessLogo: null };
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching settings.' });
  }
});

// POST /api/settings
router.post('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    user.settings = { ...(user.settings || {}), ...req.body };
    await user.save();
    res.json({ success: true, message: 'Settings saved successfully.', settings: user.settings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error saving settings.' });
  }
});

// POST /api/upload-logo
router.post('/upload-logo', verifyToken, upload.single('logo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const logoUrl = `/uploads/${req.file.filename}`;
    if (!user.settings) user.settings = {};
    user.settings.businessLogo = logoUrl;
    await user.save();

    res.json({ success: true, message: 'Logo uploaded successfully.', logoUrl });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error uploading logo.' });
  }
});

module.exports = router;
