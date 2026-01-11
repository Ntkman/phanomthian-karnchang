const { Product } = require('../models/product.model');
const Order = require('../models/order.model');
const StockTransaction = require("../models/stockTransaction.model");

exports.updateOrderStatus = async (req, res) => {
  const { id } = req.params; // Order ID
  const { status } = req.body; // 'confirmed' หรือ 'cancelled'

  try {
    // 1. ค้นหา Order
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'ไม่พบคำสั่งซื้อ' });
    
    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'รายการนี้ถูกจัดการไปแล้ว' });
    }

    // 2. ถ้ากดยืนยัน (Confirmed) ให้เริ่มกระบวนการตัดสต็อกและบันทึก Transaction
    if (status === 'confirmed') {
      for (const item of order.items) {
        // ดึง ID สินค้า (เช็คว่าใน model order เก็บเป็น productId หรือ _id)
        const productId = item.productId || item._id; 
        const product = await Product.findById(productId);

        if (!product) {
          console.error(`ไม่พบสินค้าไอดี: ${productId}`);
          continue; // ข้ามไปรายการถัดไปถ้าไม่พบสินค้า
        }

        // เก็บค่าก่อนอัปเดต
        const beforeQty = product.quantity || 0;
        const quantityToReduce = Number(item.quantity);
        const afterQty = beforeQty - quantityToReduce;

        // ตรวจสอบสต็อกว่าพอตัดหรือไม่ (กันพลาด)
        if (beforeQty < quantityToReduce) {
          return res.status(400).json({ 
            message: `สินค้า ${product.productName} ในสต็อกไม่พอ` 
          });
        }

        // A. อัปเดตจำนวนที่ตัวสินค้า
        product.quantity = afterQty;
        await product.save();

        // B. บันทึกลง StockTransaction (สำคัญมาก)
        await StockTransaction.create({
          product: product._id,
          type: "OUT",
          quantity: quantityToReduce,
          beforeQty: beforeQty,
          afterQty: afterQty,
          remark: `[ขายหน้าร้าน] อ้างอิง Order: ${order._id}`,
          // ใช้ไอดีพนักงานจาก Order หรือจากคนที่ Login กดยืนยัน (req.user.id)
          performedBy: req.user?.id || order.employeeId || "000000000000000000000000",
        });
      }
    }

    // 3. อัปเดตสถานะของ Order เป็นสถานะใหม่
    order.status = status;
    await order.save();

    res.json({ 
      message: status === 'confirmed' ? 'ยืนยันและตัดสต็อกสำเร็จ' : 'ยกเลิกคำสั่งซื้อเรียบร้อย', 
      status: status 
    });

  } catch (error) {
    console.error("Update Order Error:", error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
  }
};
// ใน controllers/order.controller.js (ส่วนที่ดึงรายการมาแสดงหน้า Request)
exports.getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    // 1. ดึงข้อมูลและสั่ง Populate
    const orders = await Order.find(filter)
      .populate('employeeId', 'employeeName') 
      .sort({ createdAt: -1 });

    // 2. ใส่บรรทัดนี้เพื่อ Debug ดูที่หน้าจอ Terminal ของ Backend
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