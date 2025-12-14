// src/models/product.model.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  weight: String,
  category: String,
  size: String,
  // เก็บ path ของรูปภาพที่ถูกบันทึกในเซิร์ฟเวอร์
  imagePaths: [String], 
  shopifyHandle: String,
  facebookAccount: String,
  instagramAccount: String,
  price: { type: Number, required: true },
  currency: { type: String, required: true },
  sku: String,
  tags: [String],
  inStock: { type: Boolean, default: true },
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
module.exports = Product;