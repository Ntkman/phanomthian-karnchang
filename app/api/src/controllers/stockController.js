const { Product } = require('../models/product.model');
const StockTransaction = require("../models/stockTransaction.model");

exports.stockIn = async (req, res) => {
  try {
    const { productId, quantity, remark } = req.body;
    if (!req.user?.id) {
  return res.status(401).json({ message: "กรุณาเข้าสู่ระบบ" });
}

const employeeId = req.user.id;


    // เปลี่ยนจาก Stock.findOne เป็น Product.findById
    let product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "ไม่พบสินค้าในระบบ" });
    }

    const beforeQty = product.quantity || 0;
    const afterQty = beforeQty + Number(quantity);

    // อัปเดตที่ตัว Product เลย
    product.quantity = afterQty;
    await product.save();

    // บันทึกประวัติ (Transaction) เหมือนเดิม
    const transaction = await StockTransaction.create({
      product: productId,
      type: "IN",
      quantity: Number(quantity),
      beforeQty,
      afterQty,
      remark,
      performedBy: employeeId,
    });

    res.json({ message: "เพิ่มสต็อกสำเร็จ", transaction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.stockOut = async (req, res) => {
  try {
    const { productId, quantity, remark } = req.body;
    if (!req.user?.id) {
  return res.status(401).json({ message: "กรุณาเข้าสู่ระบบ" });
}

const employeeId = req.user.id;


    // เปลี่ยนจาก Stock.findOne เป็น Product.findById
    let product = await Product.findById(productId);

    // ตรวจสอบว่ามีสินค้า และมีจำนวนพอให้ตัดไหม
    if (!product || product.quantity < quantity) {
      return res.status(400).json({ message: "สินค้าไม่พอ หรือไม่พบสินค้า" });
    }

    const beforeQty = product.quantity;
    const afterQty = beforeQty - Number(quantity);

    product.quantity = afterQty;
    await product.save();

    const transaction = await StockTransaction.create({
      product: productId,
      type: "OUT",
      quantity: Number(quantity),
      beforeQty,
      afterQty,
      remark,
      performedBy: employeeId,
    });

    res.json({ message: "ตัดสต็อกสำเร็จ", transaction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getStockByProduct = async (req, res) => {
  try {
    // ดึง Product มาเพื่อดูฟิลด์ quantity โดยตรง
    const product = await Product.findById(req.params.productId).select('quantity');
    res.json(product || { quantity: 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.adjustStock = async (req, res) => {
  try {
    const { productId, actualQty, remark } = req.body;
    if (!req.user?.id) {
  return res.status(401).json({ message: "กรุณาเข้าสู่ระบบ" });
}

const employeeId = req.user.id;


    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "ไม่พบสินค้า" });
    }

    const beforeQty = product.quantity || 0;
    const afterQty = Number(actualQty);

    product.quantity = afterQty;
    await product.save();

    const transaction = await StockTransaction.create({
      product: productId,
      type: "ADJUST",
      quantity: Math.abs(afterQty - beforeQty),
      beforeQty,
      afterQty,
      remark,
      performedBy: employeeId,
    });

    res.json({ message: "Adjust success", transaction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getTransactions = async (req, res) => {
  try {
    const { type, productId, startDate, endDate } = req.query;

    const filter = {};

    if (type) filter.type = type;
    if (productId) filter.product = productId;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const data = await StockTransaction.find(filter)
      .populate("product")
      .populate("performedBy", "employeeName")
      .sort({ createdAt: -1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
