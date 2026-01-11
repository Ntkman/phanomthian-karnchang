const Stock = require("../models/stock.model");
const StockTransaction = require("../models/stockTransaction.model");

exports.stockIn = async (req, res) => {
  try {
    const { productId, quantity, remark } = req.body;

    // ถ้ายังไม่ได้ทำ auth middleware ให้ mock user ไปก่อน
    const employeeId = req.user?.id || "000000000000000000000000";

    let stock = await Stock.findOne({ product: productId });

    if (!stock) {
      stock = await Stock.create({ product: productId, quantity: 0 });
    }

    const beforeQty = stock.quantity;
    const afterQty = beforeQty + quantity;

    stock.quantity = afterQty;
    await stock.save();

    const transaction = await StockTransaction.create({
      product: productId,
      type: "IN",
      quantity,
      beforeQty,
      afterQty,
      remark,
      performedBy: employeeId,
    });

    res.json({ message: "Stock in success", transaction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.stockOut = async (req, res) => {
  try {
    const { productId, quantity, remark } = req.body;
    const employeeId = req.user?.id || "000000000000000000000000";

    let stock = await Stock.findOne({ product: productId });

    if (!stock || stock.quantity < quantity) {
      return res.status(400).json({ message: "Stock not enough" });
    }

    const beforeQty = stock.quantity;
    const afterQty = beforeQty - quantity;

    stock.quantity = afterQty;
    await stock.save();

    const transaction = await StockTransaction.create({
      product: productId,
      type: "OUT",
      quantity,
      beforeQty,
      afterQty,
      remark,
      performedBy: employeeId,
    });

    res.json({ message: "Stock out success", transaction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getStockByProduct = async (req, res) => {
  try {
    const stock = await Stock.findOne({ product: req.params.productId });
    res.json(stock || { quantity: 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.adjustStock = async (req, res) => {
  try {
    const { productId, actualQty, remark } = req.body;
    const employeeId = req.user?.id || "000000000000000000000000";

    let stock = await Stock.findOne({ product: productId });

    if (!stock) {
      stock = await Stock.create({ product: productId, quantity: 0 });
    }

    const beforeQty = stock.quantity;
    const afterQty = actualQty;

    stock.quantity = afterQty;
    await stock.save();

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
