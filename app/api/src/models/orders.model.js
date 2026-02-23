const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    productName: String,
    price: Number,
    quantity: Number,
    image: String
  }],
  totalAmount: Number,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending'
  },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  rejectReason: {
  type: String,
  validate: {
    validator: function (value) {
      if (this.status === 'cancelled') {
        return !!value; // ต้องมีค่า
      }
      return true;
    },
    message: 'กรุณาระบุเหตุผลเมื่อปฏิเสธคำสั่งซื้อ'
  }
}
});

module.exports = mongoose.model('Orders', OrderSchema);