const Category = require('../models/Category');

// เพิ่มฟังก์ชันนี้ลงไป
exports.createCategory = async (req, res) => {
  try {
    const { name, abbreviation, icon } = req.body;

    // ตรวจสอบว่ามีข้อมูลครบถ้วนตาม Schema หรือไม่
    if (!name || !abbreviation) {
      return res.status(400).json({ message: "กรุณาระบุชื่อและตัวย่อหมวดหมู่" });
    }

    const newCategory = new Category({ 
      name, 
      abbreviation, 
      icon: icon || 'search' // ถ้าไม่เลือก icon ให้ใช้ search เป็นค่าเริ่มต้น
    });

    await newCategory.save();
    res.status(201).json(newCategory);
  } catch (err) {
    // จัดการกรณีชื่อหรือตัวย่อซ้ำ (Duplicate Key Error จาก MongoDB)
    if (err.code === 11000) {
      return res.status(400).json({ message: "ชื่อหรือตัวย่อหมวดหมู่ซ้ำในระบบ" });
    }
    res.status(500).json({ message: err.message });
  }
};