// src/routes/productRoutes.js
const express = require('express');
const multer = require('multer');
const productController = require('../controllers/productController');
const app = express();
const router = express.Router();
app.use('/uploads', express.static('uploads'));
// ------------------------------------------
// การตั้งค่า Multer สำหรับบันทึกไฟล์
// ------------------------------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // ต้องแน่ใจว่าโฟลเดอร์ 'uploads' มีอยู่จริงใน root project
    cb(null, 'uploads/'); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s/g, '_'));
  }
});

const upload = multer({ storage: storage });

// POST /api/products (ใช้ upload.array เพื่อรับไฟล์รูปภาพได้หลายไฟล์)
// 'productImages' คือ field name ที่ Vue Frontend ใช้ส่งมา
router.get(
    '/', 
    productController.getAllProducts
);

router.post(
  '/', 
  upload.array('productImages', 10), 
  productController.createProduct
);

module.exports = router;