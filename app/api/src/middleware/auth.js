// src/middleware/auth.js
const jwt = require('jsonwebtoken');

exports.auth = (req, res, next) => {
  try {
    // ดึง header: Authorization: Bearer <token>
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: 'ไม่พบ token กรุณาเข้าสู่ระบบ'
      });
    }

    // แยก token ออกจาก Bearer
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        message: 'รูปแบบ token ไม่ถูกต้อง'
      });
    }

    // ตรวจสอบ token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // เก็บข้อมูล user ไว้ใช้ต่อ
    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    // ไป middleware / controller ถัดไป
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Token ไม่ถูกต้องหรือหมดอายุ'
    });
  }
};
