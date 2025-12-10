// src/index.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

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
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend OK + MongoDB Connected ✅' });
});
