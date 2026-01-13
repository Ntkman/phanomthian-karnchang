const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  abbreviation: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: 3
  },
  // เพิ่มฟิลด์นี้เข้าไปครับ
  icon: {
    type: String,
    default: 'search', // ค่าเริ่มต้นถ้าไม่ได้เลือก
    trim: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);