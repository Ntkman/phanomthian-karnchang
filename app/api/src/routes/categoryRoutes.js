const express = require('express');
const router = express.Router();
const Category = require('../models/category.model');
const { Product } = require('../models/product.model');

// 1. GET all categories (คงเดิม)
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. POST a new category (แก้ไขเพื่อรับ icon)
router.post('/', async (req, res) => {
  try {
    const { name, icon } = req.body;
    
    // สร้างตัวย่ออัตโนมัติถ้าไม่ได้ส่งมา
    const abbreviation = req.body.abbreviation || name.substring(0, 3).toUpperCase();

    const category = new Category({
      name: name,
      abbreviation: abbreviation,
      icon: icon || 'search' // บันทึก icon ที่ส่งมาจาก Vue (ถ้าไม่มีใช้ search)
    });

    const newCategory = await category.save();
    res.status(201).json(newCategory);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 3. PUT update category (แก้ไขชื่อ และควรอนุญาตให้อัปเดต icon ด้วย)
router.put('/:oldName', async (req, res) => {
  try {
    const oldName = decodeURIComponent(req.params.oldName);
    const { name, icon } = req.body; // รับทั้ง name และ icon ใหม่

    // อัปเดตข้อมูลในตาราง Category
    const category = await Category.findOneAndUpdate(
      { name: oldName },
      { name: name, icon: icon }, // อัปเดตทั้งชื่อและไอคอน
      { new: true }
    );

    if (!category) return res.status(404).json({ message: "หาหมวดหมู่เดิมไม่เจอ" });

    // อัปเดตสินค้าทุกชิ้นที่เคยใช้ชื่อหมวดหมู่เดิม (ถ้ามีการเปลี่ยนชื่อ)
    if (name && name !== oldName) {
      await Product.updateMany(
        { category: oldName }, 
        { $set: { category: name } }
      );
    }
    
    res.json({ message: "Update Successful", data: category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. DELETE (คงเดิม)
router.delete('/:name', async (req, res) => {
  try {
    const categoryName = req.params.name;
    const deletedCategory = await Category.findOneAndDelete({ name: categoryName });

    if (!deletedCategory) {
      return res.status(404).json({ message: 'ไม่พบหมวดหมู่นี้' });
    }

    res.json({ message: 'ลบหมวดหมู่สำเร็จ' });
  } catch (error) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการลบ', error: error.message });
  }
});

module.exports = router;