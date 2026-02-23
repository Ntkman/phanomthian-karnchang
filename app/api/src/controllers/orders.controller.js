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
  const { status, rejectReason } = req.body;
  if (!["confirmed", "cancelled"].includes(status)) {
    return res.status(400).json({ message: "สถานะไม่ถูกต้อง" });
  }
  try {
    // 1. ค้นหา Order
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'ไม่พบคำสั่งซื้อ' });
    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'รายการนี้ได้รับการจัดการไปแล้ว' });
    }
    if (status === "cancelled" && !rejectReason) {
      return res.status(400).json({
        message: "กรุณาระบุเหตุผลในการปฏิเสธ"
      });
    }
    if (status === 'confirmed') {

      // ✅ 1. เช็ค stock ทุกตัวก่อน
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (!product) {
          return res.status(400).json({ message: "พบสินค้าที่ไม่มีในระบบ" });
        }

        if (product.quantity < item.quantity) {
          return res.status(400).json({
            message: `สต็อก ${product.productName} ไม่เพียงพอ`
          });
        }
      }

      // ✅ 2. ถ้าผ่านหมดแล้ว ค่อยตัดจริง
      for (const item of order.items) {
        const product = await Product.findById(item.product);

        const beforeQty = product.quantity;
        product.quantity -= item.quantity;
        await product.save();

        await new StockTransaction({
          product: product._id,
          type: "OUT",
          quantity: item.quantity,
          beforeQty,
          afterQty: product.quantity,
          remark: "ใช้งานซ่อม",
          performedBy: order.employeeId,
        }).save();
      }
    }
    // 3. ปรับปรุงสถานะของ Order
    // 3. ปรับปรุงสถานะของ Order
    order.status = status;

    // ถ้าเป็น cancelled → บันทึกเหตุผล
    if (status === "cancelled") {
      order.rejectReason = rejectReason;
    } else {
      // ถ้าไม่ใช่ cancelled → ลบเหตุผลออก
      order.rejectReason = undefined;
    }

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