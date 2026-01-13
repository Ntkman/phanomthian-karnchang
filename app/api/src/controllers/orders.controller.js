// controllers/order.controller.js

const { Product } = require('../models/product.model');
const Order = require('../models/orders.model');
const StockTransaction = require("../models/stockTransaction.model");

exports.createOrder = async (req, res) => {
  try {
    const newOrder = new Order(req.body);
    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(400).json({ message: "ไม่สามารถสร้างคำสั่งซื้อได้", error });
  }
};

/* =========================
   GET ORDERS (LIST)
========================= */
exports.getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const orders = await Order.find(filter)
      .populate('employeeId', 'employeeName')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
  }
};

/* =========================
   GET ORDER BY ID
========================= */
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "ไม่พบคำสั่งซื้อ" });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงข้อมูลออเดอร์" });
  }
};

exports.updateOrderStatus = async (req, res) => {
  const { id } = req.params; 
  const { status } = req.body; 

  try {
    // 1. ค้นหา Order
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'ไม่พบคำสั่งซื้อ' });
    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'รายการนี้ได้รับการจัดการไปแล้ว' });
    }

    // 2. กรณีอนุมัติ (confirmed) -> ทำการตัดสต็อกทีละรายการ
    if (status === 'confirmed') {
      for (const item of order.items) {
        // อ้างอิง ID สินค้าจาก item._id ตามโครงสร้างในรูป Order ของคุณ
        const pId = item.product; 
        const product = await Product.findById(pId);

        if (!product) {
          console.error(`❌ ไม่พบสินค้า ID: ${pId} ในระบบ`);
          continue; 
        }

        const beforeQty = Number(product.quantity || 0);
        const quantityToReduce = Number(item.quantity);
        const afterQty = beforeQty - quantityToReduce;

        // A. อัปเดตจำนวนสินค้าใน Collection Products
        product.quantity = afterQty;
        await product.save();
        if (!order.employeeId) {
  throw new Error("Order นี้ไม่มี employeeId ไม่สามารถตัด stock ได้");
}

        // B. บันทึกข้อมูลลงใน Collection StockTransactions (ตามรูปตัวอย่างที่ 2)
        const newTransaction = new StockTransaction({
          product: product._id,
          type: "OUT",
          quantity: quantityToReduce,
          beforeQty: beforeQty,
          afterQty: afterQty,
          remark: "ใช้งานซ่อม",
          performedBy: order.employeeId,
          createdAt: new Date()
        });

        await newTransaction.save();
      }
    }

    // 3. ปรับปรุงสถานะของ Order
    order.status = status;
    await order.save();

    res.json({ 
      message: status === 'confirmed' ? 'อนุมัติและตัดสต็อกสำเร็จ' : 'ปฏิเสธคำสั่งซื้อแล้ว', 
      status: order.status 
    });

  } catch (error) {
    console.error("Update Order Error:", error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    // 1. ดึงข้อมูลและสั่ง Populate
    const orders = await Order.find(filter)
      .populate('employeeId', 'employeeName') 
      .sort({ createdAt: -1 });

    console.log("------------------------------------------");
    if (orders.length > 0) {
      console.log("เช็คข้อมูลพนักงานใน Order แรก:", orders[0].employeeId);
    } else {
      console.log("ยังไม่มีข้อมูล Order ในระบบ");
    }
    console.log("------------------------------------------");

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
  }
};