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
      division,
      position,
      startDate,
      status,
      role,
    } = req.body;

    const avatar = req.file ? `/uploads/${req.file.filename}` : "";

    // ===== ตรวจค่าว่างพื้นฐาน =====
    if (!employeeName || !email || !username || !password || !phoneNumber) {
      return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบ' });
    }

    // ✅ ตรวจ division / position
    if (!division || !position) {
      return res.status(400).json({ 
        message: 'กรุณาเลือกแผนก (Division) และตำแหน่ง (Position)' 
      });
    }

    // ===== กัน email / username / phoneNumber ซ้ำ =====
    const exists = await Employee.findOne({
      $or: [{ email }, { username }, { phoneNumber }],
    });

    if (exists) {
      return res.status(400).json({
        message: 'email, username หรือเบอร์โทรนี้มีในระบบแล้ว',
      });
    }

    const employee = new Employee({
      employeeName,
      age,
      phoneNumber,
      email,
      username,
      password,
      division,
      position,
      avatar,
      startDate: startDate || Date.now(),
      status: status || 'active',
      role: role || 'employee',
    });

    await employee.save();

    const empSafe = employee.toObject();
    delete empSafe.password;

    return res.status(201).json({
      message: 'สร้างบัญชีพนักงานสำเร็จ',
      employee: empSafe,
    });

  } catch (err) {
    console.error('createEmployee error:', err);
    return res.status(500).json({
      message: 'เกิดข้อผิดพลาดในระบบ',
      error: err.message
    });
  }
};

// GET /api/employees
exports.getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('division', 'name')   // ดึงเฉพาะ field name
      .populate('position', 'name')
      .sort({ createdAt: -1 });

    // ถ้าอยากส่งกลับให้ frontend ใช้งานง่าย ๆ ตามตาราง
    const mapped = employees.map(emp => ({
      employeeCode: emp.employeeCode,          // ใช้ employeeCode ถ้ามี ไม่งั้นใช้ _id
      name: emp.employeeName,
      email: emp.email,
      division: emp.division,
      position: emp.position,
      status: emp.status,
      startDate: emp.startDate,                 // ส่ง Date ไป ให้ front format เอง
      avatar: emp.avatar || '',                 // อาจตั้ง default รูปในฝั่ง front
    }));

    res.json({ employees: mapped });
  } catch (err) {
    console.error('getEmployees error:', err);
    res.status(500).json({ message: 'ดึงข้อมูลพนักงานไม่สำเร็จ', error: err.message });
  }
};

exports.getEmployeeByCode = async (req, res) => {
  try {
    const { employeeCode } = req.params;

    const employee = await Employee.findOne({ employeeCode })
      .populate('division', 'name')
      .populate('position', 'name')
      .select('-password');

    if (!employee) {
      return res.status(404).json({ message: 'ไม่พบพนักงาน' });
    }

    res.json({ employee });
  } catch (err) {
    console.error('getEmployeeByCode error:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err.message });
  }
};

// PUT /api/employees/:employeeCode
exports.updateEmployee = async (req, res) => {
  try {
    const { employeeCode } = req.params;

    const updateData = { ...req.body };

    // ✅ กัน privilege escalation (สำคัญมาก)
    if (updateData.role && req.user.role !== 'owner') {
      delete updateData.role;
    }

    // อัปโหลด avatar
    if (req.file) {
      updateData.avatar = `/uploads/${req.file.filename}`;
    }

    const updated = await Employee.findOneAndUpdate(
      { employeeCode },
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!updated) {
      return res.status(404).json({ message: 'ไม่พบพนักงาน' });
    }

    res.json({
      message: 'อัปเดตข้อมูลพนักงานสำเร็จ',
      employee: updated,
    });

  } catch (err) {
    console.error('updateEmployee error:', err);
    res.status(500).json({
      message: 'อัปเดตไม่สำเร็จ',
      error: err.message
    });
  }
};
exports.toggleEmployeeStatus = async (req, res) => {
  try {
    const { employeeCode } = req.params;

    const employee = await Employee.findOne({ employeeCode });

    if (!employee) {
      return res.status(404).json({ message: 'ไม่พบพนักงาน' });
    }

    // toggle active <-> inactive
    employee.status = employee.status === 'active' ? 'inactive' : 'active';
    await employee.save();

    res.json({
      message: 'เปลี่ยนสถานะสำเร็จ',
      status: employee.status
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/employees/:employeeCode/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { employeeCode } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({
        message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
      });
    }

    const employee = await Employee.findOne({ employeeCode });

    if (!employee) {
      return res.status(404).json({
        message: 'ไม่พบพนักงาน'
      });
    }

    // ใส่ password ใหม่ (จะถูก hash โดย pre('save'))
    employee.password = password;
    await employee.save();

    res.json({
      message: 'รีเซ็ตรหัสผ่านเรียบร้อยแล้ว'
    });

  } catch (err) {
    console.error('resetPassword error:', err);
    res.status(500).json({
      message: 'ไม่สามารถรีเซ็ตรหัสผ่านได้'
    });
  }
};
