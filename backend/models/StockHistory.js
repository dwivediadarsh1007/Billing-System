const mongoose = require('mongoose');

const stockHistorySchema = new mongoose.Schema({
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  productId:      { type: String, required: true },   // kept as string for compat
  productName:    { type: String, default: '' },
  type:           { type: String, enum: ['sale', 'manual_add', 'manual_reduce', 'import', 'adjustment'], default: 'manual_add' },
  invoiceId:      { type: String, default: '' },
  invoiceNumber:  { type: String, default: '' },
  quantityAdded:  { type: Number, default: 0 },
  quantitySold:   { type: Number, default: 0 },
  remainingStock: { type: Number, default: 0 },
  date:           { type: Date, default: Date.now },
}, {
  timestamps: true,
  toJSON:   { virtuals: true },
  toObject: { virtuals: true },
});

stockHistorySchema.virtual('id').get(function () {
  return this._id.toString();
});

stockHistorySchema.index({ userId: 1, date: -1 });
stockHistorySchema.index({ userId: 1, productId: 1 });

module.exports = mongoose.model('StockHistory', stockHistorySchema);
