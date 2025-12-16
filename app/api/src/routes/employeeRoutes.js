const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/requireOwner');
const employeeController = require('../controllers/employeeController');

// POST /api/employees  -> createEmployee (ของเดิมที่คุณมี)
router.post('/', auth, requireOwner, employeeController.createEmployee);

// GET /api/employees   -> ดึงพนักงานทั้งหมด
router.get('/', employeeController.getEmployees);
module.exports = router;
