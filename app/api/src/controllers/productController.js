// src/controllers/productController.js
const { Product } = require('../models/product.model');
const StockTransaction = require("../models/stockTransaction.model");

exports.createProduct = async (req, res) => {
  try {
    const imagesData = req.files ? req.files.map(file => ({
      url: `/uploads/${file.filename}`,
      public_id: file.filename || `local-upload-${Date.now()}`
    })) : [];

    const {
      productName,
      productBrand,
      description,
      category,
      price,
      currency,
      quantity,
      remark // รับหมายเหตุเพิ่มมาจาก Frontend (ถ้ามี)
    } = req.body;

    const parsedPrice = parseFloat(price);
    const parsedQuantity = parseInt(quantity) || 0; // เริ่มต้นที่ 0 หากไม่ระบุ

    if (!productName || !category || isNaN(parsedPrice)) {
      return res.status(400).json({
        message: 'กรุณากรอกข้อมูลสินค้าให้ครบถ้วน: ชื่อสินค้า, หมวดหมู่, ราคา'
      });
    }

    // 1. สร้างและบันทึก Product
    const newProduct = new Product({
      productName,
      productBrand,
      description,
      category,
      images: imagesData,
      price: parsedPrice,
      quantity: parsedQuantity,
      currency: currency || 'THB',
    });

    const savedProduct = await newProduct.save();

    // 2. บันทึก Stock Transaction อัตโนมัติ (เฉพาะกรณีที่มีจำนวนมากกว่า 0)
    if (parsedQuantity > 0) {
      await StockTransaction.create({
        product: savedProduct._id,
        type: "IN",
        quantity: parsedQuantity,
        beforeQty: 0,
        afterQty: parsedQuantity,
        remark: remark || "บันทึกสินค้าใหม่เข้าระบบ",
        performedBy: req.user?.id || "000000000000000000000000", // เปลี่ยนเป็น ID พนักงานจริงถ้ามีระบบ Auth
      });
    }

    res.status(201).json({
      message: 'สร้างสินค้าและบันทึกสต็อกสำเร็จ',
      product: savedProduct
    });

  } catch (error) {
    console.error('Error creating product:', error);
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

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params; // ดึง ID จาก URL parameter
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'ไม่พบสินค้า' });
    }
    res.status(200).json(product);
  } catch (error) {
    console.error('Error fetching product detail:', error);
    // ตรวจสอบ Mongoose CastError หาก ID ไม่ถูกต้อง
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'รูปแบบ ID สินค้าไม่ถูกต้อง' });
    }
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงรายละเอียดสินค้า' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // 1. ตรวจสอบว่ามีสินค้าจริงหรือไม่
    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      return res.status(404).json({ message: 'ไม่พบสินค้าที่ต้องการแก้ไข' });
    }

    // 2. จัดการข้อมูล Tags (ถ้ามีการส่งมาเป็น String เหมือนตอน Create)
    if (typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);
    }

    // 3. ทำการอัปเดตข้อมูล
    // หมายเหตุ: การใช้ findByIdAndUpdate จะไม่ trigger pre('save') hook 
    // ซึ่งดีแล้ว เพราะ SKU ไม่ควรเปลี่ยนหลังจากสร้างสินค้าไปแล้ว
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updateData },
      { 
        new: true,           // คืนค่าข้อมูลตัวที่อัปเดตแล้วกลับมา
        runValidators: true  // ตรวจสอบความถูกต้องของข้อมูลตาม Schema
      }
    );

    res.status(200).json({
      message: 'อัปเดตข้อมูลสินค้าสำเร็จ',
      product: updatedProduct
    });

  } catch (error) {
    console.error('Error updating product:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'ข้อมูลไม่ถูกต้อง',
        details: error.message
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'รูปแบบ ID สินค้าไม่ถูกต้อง' });
    }

    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูลสินค้า' });
  }
};

exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params; // รับค่า ID จาก URL Parameter

        // ลบสินค้าออกจากฐานข้อมูล
        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            // หากไม่พบสินค้าด้วย ID นั้น
            return res.status(404).json({ message: 'Product not found' });
        }

        // ตอบกลับว่าลบสำเร็จ (สถานะ 200 OK หรือ 204 No Content)
        res.status(200).json({ 
             message: 'Product successfully deleted',
             deletedProduct: product
        });

    } catch (error) {
        console.error('Error in deleteProduct:', error);
        // ตอบกลับด้วยสถานะ 500 Internal Server Error หากเกิดข้อผิดพลาด DB
        res.status(500).json({ message: 'Internal server error during deletion', error: error.message });
    }
};