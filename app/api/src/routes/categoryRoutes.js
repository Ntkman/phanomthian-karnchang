const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

// GET all categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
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