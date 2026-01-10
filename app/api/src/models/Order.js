const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  items: [{
    productName: String,
    price: Number,
    quantity: Number,
    image: String
  }],
  totalAmount: Number,
  status: {
    type: String,
    default: 'pending' // pending, completed, cancelled
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', OrderSchema);