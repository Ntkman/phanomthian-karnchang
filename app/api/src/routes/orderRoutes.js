const express = require('express');
const router = express.Router();
const Order = require('../models/Orders');
const { Product } = require('../models/product.model');
// ตัวอย่างในส่วนที่ดึงข้อมูล Order ทั้งหมด
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'pending' })
      .populate('employeeId', 'employeeName') // ดึงเฉพาะชื่อพนักงานออกมา
      .sort({ createdAt: -1 });
    
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// 1. POST: สร้างคำสั่งซื้อใหม่ (เรียกจากหน้า ProductPage)
router.post('/', async (req, res) => {
  try {
    const newOrder = new Order(req.body);
    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(400).json({ message: "ไม่สามารถสร้างคำสั่งซื้อได้", error });
  }
});

// 2. GET: ดึงรายการคำสั่งซื้อ (เรียกจากหน้า RequestPage)
// รองรับ filter ?status=pending
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .populate('employeeId', 'employeeName')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงข้อมูล" });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "ไม่พบคำสั่งซื้อ" });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงข้อมูลออเดอร์" });
  }
});

// 3. PUT: อัปเดตสถานะ (ยืนยัน/ยกเลิก จากหน้า RequestPage)
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    
    // ค้นหาออเดอร์เดิมก่อนเพื่อดูข้อมูลสินค้าข้างใน
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "ไม่พบคำสั่งซื้อ" });

    // --- Logic เพิ่มเติม: ตัดสต็อกเมื่อกดยืนยัน ---
    // เช็คว่าถ้าสถานะที่ส่งมาคือ 'confirmed' และสถานะเดิมไม่ใช่ 'confirmed'
    if (status === 'confirmed' && order.status !== 'confirmed') {
      for (const item of order.items) {
        // อัปเดตสต็อกในตาราง Product โดยลดค่า (negative) ตามจำนวนที่สั่ง
        await Product.findByIdAndUpdate(item.product, {
          $inc: { quantity: -item.quantity } 
        });
      }
    }
    // ---------------------------------------

    // อัปเดตสถานะในตัว Order เอง
    order.status = status;
    const updatedOrder = await order.save();
    
    res.json(updatedOrder);
  } catch (error) {
    console.error("Update Order Error:", error);
    res.status(400).json({ message: "ไม่สามารถอัปเดตสถานะได้", error });
  }
});

module.exports = router;