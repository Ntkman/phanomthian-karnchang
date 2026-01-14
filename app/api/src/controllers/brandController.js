const Brand = require("../models/brand.model");

// =======================
// POST: เพิ่มยี่ห้อใหม่
// =======================
exports.createBrand = async (req, res) => {
  try {
    const { name, abbreviation, category } = req.body;

    if (!name || !abbreviation || !category) {
      return res.status(400).json({ message: "กรุณากรอกข้อมูลให้ครบ" });
    }

    const newBrand = new Brand({
      name,
      abbreviation,
      category,
    });

    await newBrand.save();
    res.status(201).json(newBrand);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =======================
// GET: ดึงยี่ห้อตามหมวดหมู่
// =======================
exports.getBrands = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};

    const brands = await Brand.find(filter).sort({ name: 1 });
    res.json(brands);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =======================
// DELETE: ลบยี่ห้อ
// =======================
exports.deleteBrand = async (req, res) => {
  try {
    const { name, category } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        message: "กรุณาระบุชื่อยี่ห้อและหมวดหมู่",
      });
    }

    const deletedBrand = await Brand.findOneAndDelete({ name, category });

    if (!deletedBrand) {
      return res.status(404).json({
        message: "ไม่พบยี่ห้อสินค้าที่ระบุ",
      });
    }

    res.json({ message: "ลบยี่ห้อสินค้าสำเร็จ" });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};
