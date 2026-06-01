// src/index.js
require('dotenv').config({ path: `.env.${process.env.NODE_ENV || 'development'}` });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
// Routes
const employeeRoutes = require('./routes/employeeRoutes');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const stockRoutes = require('./routes/stockRoutes');
const rejectReasonRoutes = require("./routes/rejectReason.routes");
const categoryRoutes = require('./routes/categoryRoutes');
const brandRoutes = require("./routes/brandRoutes");
const orderRoutes = require('./routes/orderRoutes');
const divisionRoutes = require('./routes/divisionRoutes');
const positionRoutes = require('./routes/positionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const profileRoutes = require('./routes/profileRoutes')
const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

// ให้ browser เข้าถึงรูปที่ upload
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
/* ================= ROUTES ================= */
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/products', productRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api', profileRoutes);
app.use('/api/categories', categoryRoutes);
app.use("/api/brands", brandRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/divisions', divisionRoutes);
app.use('/api/positions', positionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use("/api/reject-reasons", rejectReasonRoutes);
/* ================= CONFIG ================= */
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

/* ================= DB CONNECT ================= */
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
     console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to connect MongoDB', err);
  });

/* ================= TEST ROUTE ================= */
app.get('/api', (req, res) => {
  res.json({ message: 'Backend OK + MongoDB Connected ✅' });
});
