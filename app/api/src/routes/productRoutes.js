// src/routes/productRoutes.js
const express = require('express');
const multer = require('multer');
const { auth } = require('../middleware/auth');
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

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'), false);
    }
    cb(null, true);
  }
});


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
  upload.array('productImages', 10),
  productController.updateProduct
);


router.delete(
  '/:id',
  productController.deleteProduct
);

module.exports = router;