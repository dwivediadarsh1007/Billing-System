const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  userId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name:    { type: String, required: true, trim: true },
  phone:   { type: String, default: '', trim: true },
  email:   { type: String, default: '', trim: true, lowercase: true },
  gstin:   { type: String, default: '', trim: true },
  pan:     { type: String, default: '', trim: true },
  address: { type: String, default: '' },
}, {
  timestamps: true,
  toJSON:   { virtuals: true },
  toObject: { virtuals: true },
});

customerSchema.virtual('id').get(function () {
  return this._id.toString();
});

customerSchema.index({ userId: 1, name: 'text', phone: 'text' });

module.exports = mongoose.model('Customer', customerSchema);
