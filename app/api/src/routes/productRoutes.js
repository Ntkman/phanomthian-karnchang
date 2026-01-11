// src/routes/productRoutes.js
const express = require('express');
const multer = require('multer');
const productController = require('../controllers/productController');
const router = express.Router();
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

router.get(
    '/', 
    productController.getAllProducts
);

router.get(
    '/:id', 
    productController.getProductById
);

router.post(
  '/', 
  upload.array('productImages', 10), 
  productController.createProduct
);

router.put(
    '/:id', 
    productController.updateProduct
);

router.delete(
    '/:id', 
    productController.deleteProduct // ต้องเรียกไปยัง Controller function ที่ชื่อว่า deleteProduct
);

module.exports = router;