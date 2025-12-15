const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

// POST /api/employees  -> createEmployee (ของเดิมที่คุณมี)
router.post('/', employeeController.createEmployee);

// GET /api/employees   -> ดึงพนักงานทั้งหมด
router.get('/', employeeController.getEmployees);
module.exports = router;
