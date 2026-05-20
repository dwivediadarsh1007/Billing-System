const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  id:          { type: String },        // product id reference (string for compat)
  name:        { type: String, required: true },
  code:        { type: String, default: '' },
  price:       { type: Number, default: 0 },
  gst:         { type: Number, default: 0 },
  quantity:    { type: Number, default: 1 },
  total:       { type: Number, default: 0 },
  gstAmount:   { type: Number, default: 0 },
  totalWithGst:{ type: Number, default: 0 },
}, { _id: false });

const invoiceMetaSchema = new mongoose.Schema({
  number:      { type: String, default: '' },
  date:        { type: String, default: '' },
  dueDate:     { type: String, default: '' },
  time:        { type: String, default: '' },
}, { _id: false });

const invoiceCustomerSchema = new mongoose.Schema({
  name:    { type: String, default: '' },
  phone:   { type: String, default: '' },
  email:   { type: String, default: '' },
  gstin:   { type: String, default: '' },
  address: { type: String, default: '' },
}, { _id: false });

const invoiceSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  invoice:     { type: invoiceMetaSchema, default: () => ({}) },
  customer:    { type: invoiceCustomerSchema, default: () => ({}) },
  items:       { type: [invoiceItemSchema], default: [] },
  subtotal:    { type: Number, default: 0 },
  gstAmount:   { type: Number, default: 0 },
  grandTotal:  { type: Number, default: 0 },
  discount:    { type: Number, default: 0 },
  paymentMode: { type: String, default: 'Cash' },
  status:      { type: String, enum: ['draft', 'paid', 'unpaid', 'cancelled'], default: 'draft' },
  notes:       { type: String, default: '' },
}, {
  timestamps: true,
  toJSON:   { virtuals: true },
  toObject: { virtuals: true },
});

invoiceSchema.virtual('id').get(function () {
  return this._id.toString();
});

invoiceSchema.index({ userId: 1, 'invoice.number': 1 });
invoiceSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
