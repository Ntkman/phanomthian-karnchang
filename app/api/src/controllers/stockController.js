const { Product } = require('../models/product.model');
const StockTransaction = require("../models/stockTransaction.model");
const Order = require("../models/orders.model");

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

    const product = await Product.findById(productId);

    if (!product || product.quantity < quantity) {
      return res.status(400).json({ message: "สินค้าไม่พอ หรือไม่พบสินค้า" });
    }

    const beforeQty = product.quantity;
    const afterQty = beforeQty - Number(quantity);

    // ⭐ ลด stock
    product.quantity = afterQty;
    await product.save();

    // ⭐ บันทึก transaction
    const transaction = await StockTransaction.create({
      product: productId,
      type: "OUT",
      quantity: Number(quantity),
      beforeQty,
      afterQty,
      remark,
      performedBy: employeeId,
    });

    // ⭐⭐⭐ NEW: สร้าง Order อัตโนมัติ ⭐⭐⭐

    const totalAmount = product.price * Number(quantity);

    await Order.create({
      items: [
        {
          product: product._id,
          productName: product.productName,
          price: product.price,
          quantity: Number(quantity),
          image: product.images?.[0]?.url || "",
        },
      ],
      totalAmount,
      status: "confirmed", // สำคัญมาก
      employeeId,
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
    const { type, productId, category, brand, startDate, endDate } = req.query;

    const matchStage = {};

    if (type) matchStage.type = type;

    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) matchStage.createdAt.$lte = new Date(endDate);
    }

    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: "products",
          localField: "product",
          foreignField: "_id",
          as: "product"
        }
      },
      { $unwind: "$product" }
    ];

    // filter ตาม productId
    if (productId) {
      pipeline.push({
        $match: { "product._id": new mongoose.Types.ObjectId(productId) }
      });
    }

    // filter ตาม category
    if (category) {
      pipeline.push({
        $match: { "product.category": category }
      });
    }

    // filter ตาม brand
    if (brand) {
      pipeline.push({
        $match: { "product.productBrand": brand }
      });
    }

    pipeline.push(
      {
        $lookup: {
          from: "employees",
          localField: "performedBy",
          foreignField: "_id",
          as: "performedBy"
        }
      },
      {
        $unwind: {
          path: "$performedBy",
          preserveNullAndEmptyArrays: true
        }
      },
      { $sort: { createdAt: -1 } }
    );

    const data = await StockTransaction.aggregate(pipeline);

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};