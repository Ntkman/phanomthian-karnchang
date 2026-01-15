const Employee = require('../models/employee.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const JWT_SECRET = process.env.JWT_SECRET;

exports.login = async (req, res) => {
  try {
    if (!JWT_SECRET) {
      console.error('❌ JWT_SECRET is not defined in .env');
      return res.status(500).json({ message: 'Server config error (no JWT_SECRET)' });
    }

    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'กรุณากรอก Username และ Password' });
    }

    const user = await Employee.findOne({
      $or: [
        { username: username },
        { email: username }
      ]
    });

    if (!user) {
      return res.status(400).json({ message: 'ไม่พบผู้ใช้นี้' });
    }

    // ⭐ เช็คสถานะพนักงาน
    if (user.status !== 'active') {
      return res.status(403).json({
        message: 'บัญชีนี้ถูกระงับการใช้งาน'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'รหัสผ่านไม่ถูกต้อง' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'เข้าสู่ระบบสำเร็จ',
      token,
      user: {
        _id: user._id,
        employeeCode: user.employeeCode,
        username: user.username,
        email: user.email,
        employeeName: user.employeeName,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: error.message });
  }
};
