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
    default: 'pending'
  },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee', // ต้องตรงกับชื่อ model ใน Employee.js
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', OrderSchema);