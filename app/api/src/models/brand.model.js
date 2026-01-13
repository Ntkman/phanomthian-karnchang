const mongoose = require("mongoose");

const brandSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true }, // ผูกกับชื่อหมวดหมู่
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Brand", brandSchema);