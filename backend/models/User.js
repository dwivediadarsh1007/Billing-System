const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const bankSchema = new mongoose.Schema({
  bankName: { type: String, default: '' },
  accountHolderName: { type: String, default: '' },
  accountNumber: { type: String, default: '' },
  ifsc: { type: String, default: '' },
}, { _id: false });

const businessInfoSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  shopName: { type: String, default: '' },
  ownerName: { type: String, default: '' },
  address: { type: String, default: '' },
  gstin: { type: String, default: '' },
  pan: { type: String, default: '' },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  businessLogo: { type: String, default: '' },
  bank: { type: bankSchema, default: () => ({}) },
}, { _id: false });

const settingsSchema = new mongoose.Schema({
  currency: { type: String, default: '₹' },
  darkMode: { type: Boolean, default: false },
  businessLogo: { type: String, default: null },
}, { _id: false });

const userSchema = new mongoose.Schema({
  shopName:     { type: String, required: true, trim: true },
  ownerName:    { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:     { type: String, required: true },
  phone:        { type: String, default: '' },
  role:         { type: String, enum: ['user', 'admin'], default: 'user' },
  businessInfo: { type: businessInfoSchema, default: () => ({}) },
  settings:     { type: settingsSchema, default: () => ({}) },
  lastLogin:    { type: Date, default: Date.now },
}, {
  timestamps: true,
  toJSON:   { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual id → _id string (so frontend receives "id" not "_id")
userSchema.virtual('id').get(function () {
  return this._id.toString();
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
