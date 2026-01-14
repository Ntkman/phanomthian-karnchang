const Category = require('../models/category.model');
const { Product } = require('../models/product.model');

// GET all categories
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST create new category
exports.createCategory = async (req, res) => {
  try {
    const { name, icon } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'กรุณาระบุชื่อหมวดหมู่' });
    }

    // สร้าง abbreviation อัตโนมัติ
    const abbreviation =
      req.body.abbreviation || name.substring(0, 3).toUpperCase();

    const category = new Category({
      name,
      abbreviation,
      icon: icon || 'search',
    });

    const newCategory = await category.save();
    res.status(201).json(newCategory);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(400)
        .json({ message: 'ชื่อหรือตัวย่อหมวดหมู่ซ้ำในระบบ' });
    }
    res.status(400).json({ message: err.message });
  }
};

// PUT update category
exports.updateCategory = async (req, res) => {
  try {
    const oldName = decodeURIComponent(req.params.oldName);
    const { name, icon } = req.body;

    const category = await Category.findOneAndUpdate(
      { name: oldName },
      { name, icon },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: 'หาหมวดหมู่เดิมไม่เจอ' });
    }

    // ถ้าเปลี่ยนชื่อ → อัปเดต Product
    if (name && name !== oldName) {
      await Product.updateMany(
        { category: oldName },
        { $set: { category: name } }
      );
    }

    res.json({ message: 'Update Successful', data: category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE category
exports.deleteCategory = async (req, res) => {
  try {
    const { name } = req.params;

    const deletedCategory = await Category.findOneAndDelete({ name });

    if (!deletedCategory) {
      return res.status(404).json({ message: 'ไม่พบหมวดหมู่นี้' });
    }

    res.json({ message: 'ลบหมวดหมู่สำเร็จ' });
  } catch (err) {
    res.status(500).json({
      message: 'เกิดข้อผิดพลาดในการลบ',
      error: err.message,
    });
  }
};
