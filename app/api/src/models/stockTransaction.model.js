const mongoose = require('mongoose');

const stockTransactionSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },

  type: {
    type: String,
    enum: ['IN', 'OUT', 'ADJUST'],
    required: true
  },

  quantity: {
    type: Number,
    required: true
  },

  beforeQty: {
    type: Number,
    required: true
  },

  afterQty: {
    type: Number,
    required: true
  },

  remark: {
    type: String
  },

  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  }

}, { timestamps: true });

module.exports = mongoose.model('StockTransaction', stockTransactionSchema);
