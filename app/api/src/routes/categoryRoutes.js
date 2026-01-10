const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const { Product } = require('../models/product.model');
// GET all categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:oldName', async (req, res) => {
  try {
    const oldName = decodeURIComponent(req.params.oldName);
    const newName = req.body.name;

    // 1. อัปเดตชื่อในตาราง Category เองก่อน
    const category = await Category.findOneAndUpdate(
      { name: oldName },
      { name: newName },
      { new: true }
    );

    if (!category) return res.status(404).json({ message: "หาหมวดหมู่เดิมไม่เจอ" });

    // 2. 🚩 จุดสำคัญ: อัปเดตสินค้าทุกชิ้นที่เคยใช้ชื่อเก่า ให้ใช้ชื่อใหม่
    await Product.updateMany(
      { category: oldName }, 
      { $set: { category: newName } }
    );
    
    // 3. (แถม) อัปเดตใน Brand ด้วย (ถ้ามีเก็บ category)
    // await Brand.updateMany({ category: oldName }, { $set: { category: newName } });

    res.json({ message: "Update Successful", data: category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST a new category (เรียกจากปุ่ม "เพิ่มหมวดหมู่" ใน Vue)
router.post('/', async (req, res) => {
  // สร้างตัวย่ออัตโนมัติ 3 หลักจากชื่อหมวดหมู่ (ถ้าไม่ได้ส่งมา)
  const name = req.body.name;
  const abbreviation = req.body.abbreviation || name.substring(0, 3).toUpperCase();

  const category = new Category({
    name: name,
    abbreviation: abbreviation
  });

  try {
    const newCategory = await category.save();
    res.status(201).json(newCategory);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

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