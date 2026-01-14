const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true // 1 product มี stock ได้แถวเดียว
  },

  quantity: {
    type: Number,
    ref: 'Product',
    default: 0,
    min: 0
  },

}, { timestamps: true });

module.exports = mongoose.model('Stock', stockSchema);
