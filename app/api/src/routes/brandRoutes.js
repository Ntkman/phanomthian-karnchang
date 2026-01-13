const express = require("express");
const router = express.Router();
const Brand = require("../models/brand.model");

// POST: เพิ่มยี่ห้อใหม่
router.post("/", async (req, res) => {
  try {
    const { name, category } = req.body;
    const newBrand = new Brand({ name, category });
    await newBrand.save();
    res.status(201).json(newBrand);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET: ดึงยี่ห้อตามหมวดหมู่
router.get("/", async (req, res) => {
  try {
    const { category } = req.query; 
    let filter = {};
    if (category) {
      filter.category = category; // กรองเอาเฉพาะยี่ห้อที่อยู่ในหมวดนี้
    }
    const brands = await Brand.find(filter).sort({ name: 1 });
    res.json(brands);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/', async (req, res) => {
  try {
    const { name, category } = req.body; // รับค่าจาก data: { name, category } ที่ส่งมาจาก Vue

    if (!name || !category) {
      return res.status(400).json({ message: 'กรุณาระบุชื่อยี่ห้อและหมวดหมู่' });
    }

    // ลบโดยใช้ทั้งชื่อและหมวดหมู่เพื่อป้องกันการลบผิดตัว
    const deletedBrand = await Brand.findOneAndDelete({ name, category });

    if (!deletedBrand) {
      return res.status(404).json({ message: 'ไม่พบยี่ห้อสินค้าที่ระบุ' });
    }

    res.json({ message: 'ลบยี่ห้อสินค้าสำเร็จ' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

module.exports = router;