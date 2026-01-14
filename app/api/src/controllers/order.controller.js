// ตัวอย่างไฟล์ controllers/order.controller.js
const { Product } = require('../models/product.model');
const Order = require('../models/order.model');

exports.updateOrderStatus = async (req, res) => {
  const { id } = req.params; // Order ID
  const { status } = req.body; // 'confirmed' หรือ 'cancelled'

  try {
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'ไม่พบคำสั่งซื้อ' });
    if (order.status !== 'pending') return res.status(400).json({ message: 'รายการนี้ถูกจัดการไปแล้ว' });

    if (status === 'confirmed') {
      // --- วนลูปเช็คและตัดสต็อก ---
      for (const item of order.items) {
        // ค้นหาสินค้าที่ ID ตรงกัน และ สต็อกต้อง >= จำนวนที่สั่ง
        const product = await Product.findOneAndUpdate(
          { _id: item._id, quantity: { $gte: item.quantity } }, 
          { $inc: { quantity: -item.quantity } },
          { new: true }
        );

        if (!product) {
          // ถ้าหาสินค้าไม่เจอ หรือ สต็อกมีไม่พอ ($gte ไม่ผ่าน)
          return res.status(400).json({ 
            message: `สินค้า ${item.productName} ไม่พอ หรือสต็อกจะติดลบ! (คงเหลือในระบบไม่ถึง ${item.quantity})` 
          });
        }
      }
    }

    // อัปเดตสถานะ Order เป็น confirmed หรือ cancelled
    order.status = status;
    await order.save();

    res.json({ message: 'อัปเดตสถานะสำเร็จ', order });
  } catch (error) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
  }
};