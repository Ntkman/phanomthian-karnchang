const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/requireOwner');
const employeeController = require('../controllers/employeeController');

// POST /api/employees  -> createEmployee (ของเดิมที่คุณมี)
router.post('/', auth, requireOwner, employeeController.createEmployee);

// GET /api/employees   -> ดึงพนักงานทั้งหมด
router.get('/', employeeController.getEmployees);

// ดูข้อมูลพนักงานรายคน
router.get('/:employeeCode', auth, employeeController.getEmployeeByCode);

// แก้ไขข้อมูลพนักงาน
router.put('/:employeeCode', auth, requireOwner, employeeController.updateEmployee);

module.exports = router;
