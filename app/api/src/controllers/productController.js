// src/controllers/productController.js
const { Product } = require('../models/product.model');

exports.createProduct = async (req, res) => {
  try {
    const imagesData = req.files ? req.files.map(file => ({
      url: file.path,
      public_id: file.filename || `local-upload-${Date.now()}`
    })) : [];

    const {
      productName,
      productBrand,
      description,
      category,
      price,
      currency,
      tags
    } = req.body;
    const parsedTags = tags
      ? tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
      : [];

    // แปลง Number (price, quantity, minimumQuantity)
    const parsedPrice = parseFloat(price);

    // 4. ตรวจสอบข้อมูลพื้นฐานที่จำเป็น (Validation)
    if (!productName || !category || isNaN(parsedPrice)) {
      return res.status(400).json({
        message: 'กรุณากรอกข้อมูลสินค้าให้ครบถ้วน: ชื่อสินค้า, หมวดหมู่, ราคา, และจำนวนในสต็อก'
      });
    }

    // 5. สร้าง Instance ใหม่ของ Product
    const newProduct = new Product({
      productName,
      productBrand,
      description,
      category,
      images: imagesData,
      price: parsedPrice,
      currency: currency || 'THB',
      tags: parsedTags,
    });

    // 6. บันทึก Product ลงใน MongoDB (จะ trigger pre('save') hook เพื่อสร้าง SKU)
    const savedProduct = await newProduct.save();

    // 7. ตอบกลับ (อาจลบข้อมูลที่ไม่จำเป็นออกก่อนส่ง เช่น public_id ของรูปภาพ)
    res.status(201).json({
      message: 'สร้างสินค้าสำเร็จ',
      product: savedProduct
    });

  } catch (error) {
    console.error('Error creating product:', error);

    // จัดการ Error ที่มาจาก Mongoose เช่น Validation Error
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'ข้อมูลไม่ถูกต้อง',
        details: error.message
      });
    }

    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการสร้างสินค้า', error: error.message });
  }
};

exports.getAllProducts = async (req, res) => {
try {
// 1. ดึง Query Parameter 'category' ออกมา
const { category } = req.query;
// 2. สร้าง Object เงื่อนไขสำหรับ Mongoose Query
//    ถ้ามี category ใน URL จะใช้ { category: '...' } เป็นเงื่อนไข
//    ถ้าไม่มี category จะใช้ {} (ดึงทั้งหมด)
const query = {};
if (category) {
query.category = category;
}
// 3. ใช้เงื่อนไข (query) ในการค้นหา
const products = await Product.find(query); 
// 4. ส่งข้อมูลกลับ
res.status(200).json(products);
} catch (error) {
console.error('Error finding product:', error);
// 5. แก้ไขข้อความ Error ให้สื่อสารมากขึ้น
res.status(500).json({ message: 'Server error while fetching products.' }); 
}
};