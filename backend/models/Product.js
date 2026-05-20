const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name:            { type: String, required: true, trim: true },
  code:            { type: String, default: '', trim: true },
  category:        { type: String, default: 'general', trim: true },
  description:     { type: String, default: '' },
  price:           { type: Number, default: 0, min: 0 },
  gst:             { type: Number, default: 0, min: 0, max: 100 },
  stock:           { type: Number, default: 0, min: 0 },
  defaultQuantity: { type: Number, default: 1, min: 1 },
  lastUpdated:     { type: Date, default: Date.now },
}, {
  timestamps: true,
  toJSON:   { virtuals: true },
  toObject: { virtuals: true },
});

productSchema.virtual('id').get(function () {
  return this._id.toString();
});

// Compound index: user's products searchable by code
productSchema.index({ userId: 1, code: 1 });
productSchema.index({ userId: 1, name: 'text', code: 'text' });

module.exports = mongoose.model('Product', productSchema);
