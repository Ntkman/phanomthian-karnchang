// src/index.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const employeeRoutes = require('./routes/employeeRoutes');
const authRoutes = require('./routes/authRoutes');
// นำเข้า Product Route ใหม่
const productRoutes = require('./routes/productRoutes'); 

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// Middleware เพื่อให้เข้าถึงรูปภาพที่ถูกอัปโหลดได้จากเบราว์เซอร์
app.use('/uploads', express.static('uploads')); 

// Routes
app.use('/api/employees', employeeRoutes);
app.use('/api/auth', authRoutes);
// เพิ่ม Product Route
app.use('/api/products', productRoutes);
// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/employees', employeeRoutes);
app.use('/api/auth', authRoutes);

// ดึงค่าจาก .env
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// เชื่อมต่อ MongoDB
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');

    // เริ่มรัน server หลังจากเชื่อม DB สำเร็จ
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to connect MongoDB', err);
  });

// Route ทดสอบ
app.get('/api', (req, res) => {
  res.json({ message: 'Backend OK + MongoDB Connected ✅' });
});
