// src/controllers/productController.js
const Product = require('../models/product.model');

// ฟังก์ชันสำหรับบันทึกสินค้าใหม่
exports.createProduct = async (req, res) => {
  try {
    // 1. ตรวจสอบและดึงไฟล์ที่อัปโหลดโดย Multer
    const imagePaths = req.files ? req.files.map(file => file.path) : [];

    // 2. ดึงข้อมูล Text จาก req.body (ต้องจัดการ Parsing ข้อมูลที่ส่งมาเป็น string ผ่าน FormData)
    const { 
        name, description, weight, category, size, 
        shopifyHandle, facebookAccount, instagramAccount, 
        price, currency, sku, 
        tags, inStock 
    } = req.body;

    // 3. แปลงข้อมูลที่จำเป็นต้องเป็น Type อื่นจาก String
    const parsedTags = JSON.parse(tags || '[]'); // แปลง tags จาก String เป็น Array
    const parsedInStock = inStock === 'true'; // แปลง inStock จาก String เป็น Boolean
    const parsedPrice = parseFloat(price); // แปลง price จาก String เป็น Number

    if (isNaN(parsedPrice)) {
      return res.status(400).json({ message: 'Price must be a valid number.' });
    }

    // 4. สร้าง Instance ใหม่ของ Product
    const newProduct = new Product({
      name, description, weight, category, size,
      images: imagePaths,
      shopifyHandle, facebookAccount, instagramAccount,
      price: parsedPrice,
      currency,
      sku,
      tags: parsedTags,
      inStock: parsedInStock,
    });

    // 5. บันทึก Product ลงใน MongoDB
    const savedProduct = await newProduct.save();

    res.status(201).json({ 
        message: 'Product created successfully', 
        product: savedProduct 
    });

  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ message: 'Server error while creating product.' });
  }
};

exports.getAllProducts = async (req, res) =>{
    try {
    const products = await Product.find({})
        res.status(200).json(products);
    } catch (error){
        console.error('Error finding product:', error);
        res.status(500).json({ message: 'Server error while creating product.' });
    }
};