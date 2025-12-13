const Employee = require('../models/employee.model');

// สร้าง employee ใหม่ (เอาไว้ทดสอบ login)
exports.createEmployee = async (req, res) => {
  try {
    const {
      employeeName,
      age,
      phoneNumber,
      email,
      username,
      password,
      role,
    } = req.body;

    // เช็คค่าว่างง่าย ๆ ก่อน
    if (!employeeName || !email || !username || !password || !phoneNumber) {
      return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบ' });
    }

    // กัน email / username ซ้ำ
    const exists = await Employee.findOne({
      $or: [{ email }, { username }],
    });

    if (exists) {
      return res
        .status(400)
        .json({ message: 'email หรือ username นี้มีในระบบแล้ว' });
    }

    const employee = new Employee({
      employeeName,
      age,
      phoneNumber,
      email,
      username,
      password, // เดี๋ยว pre('save') จะ hash ให้เอง
      role: role || 'employee', // กันกรณีไม่ได้ส่งมา = employee
    });

    await employee.save();

    // ไม่ส่ง password กลับไป
    const empSafe = employee.toObject();
    delete empSafe.password;

    res.status(201).json({
      message: 'สร้างบัญชีพนักงานสำเร็จ',
      employee: empSafe,
    });
  } catch (err) {
    console.error('createEmployee error:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในระบบ', error: err.message });
  }
};
