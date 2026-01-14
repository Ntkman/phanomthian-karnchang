const Employee = require('../models/employee.model');
const bcrypt = require('bcryptjs');

/**
 * GET /api/me
 * ✔ โครงสร้างตรงกับ frontend
 */
exports.getMyProfile = async (req, res) => {
  try {
    const employee = await Employee.findById(req.user.id)
      .select('-password');

    res.json({
      employeeName: employee.employeeName,
      username: employee.username,
      email: employee.email,
      phoneNumber: employee.phoneNumber,
      age: employee.age,
      avatar: employee.avatar,
      employeeCode: employee.employeeCode,
      role: employee.role,
    });
  } catch {
    res.status(500).json({ message: 'โหลดข้อมูลไม่สำเร็จ' });
  }
};

/**
 * PUT /api/me
 * ✔ รองรับ avatar
 * ✔ ไม่ให้แก้ username
 * ✔ กัน email / phone ซ้ำ
 */
exports.updateMyProfile = async (req, res) => {
  try {
    const allowedFields = [
      'employeeName',
      'phoneNumber',
      'email',
      'age',
    ];

    const updateData = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // avatar
    if (req.file) {
      updateData.avatar = `/uploads/${req.file.filename}`;
    }

    // กัน email / phone ซ้ำ (ยกเว้นตัวเอง)
    if (updateData.email || updateData.phoneNumber) {
      const duplicate = await Employee.findOne({
        _id: { $ne: req.user.id },
        $or: [
          updateData.email ? { email: updateData.email } : null,
          updateData.phoneNumber ? { phoneNumber: updateData.phoneNumber } : null,
        ].filter(Boolean),
      });

      if (duplicate) {
        return res.status(400).json({
          message: 'Email หรือเบอร์โทรถูกใช้งานแล้ว',
        });
      }
    }

    const updated = await Employee.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'อัปเดตข้อมูลสำเร็จ',
      employee: updated,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/me/password
 * ✔ ตรงกับ frontend (ส่งมาแค่ password)
 */
exports.changeMyPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({
        message: 'รหัสผ่านต้องอย่างน้อย 6 ตัวอักษร',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    await Employee.findByIdAndUpdate(req.user.id, {
      password: hashed,
    });

    res.json({ message: 'รีเซ็ตรหัสผ่านสำเร็จ' });
  } catch {
    res.status(500).json({ message: 'ไม่สามารถรีเซ็ตรหัสผ่านได้' });
  }
};
