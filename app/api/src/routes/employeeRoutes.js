const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/requireOwner');
const employeeController = require('../controllers/employeeController');
const upload = require("../middleware/upload");

// POST /api/employees
router.post('/', upload.single("avatar"), auth, requireOwner, employeeController.createEmployee);

// GET /api/employees
router.get('/', employeeController.getEmployees);

// GET /api/employees/:employeeCode
router.get('/:employeeCode', auth, employeeController.getEmployeeByCode);

// PUT /api/employees/:employeeCode
router.put('/:employeeCode', upload.single('avatar'), auth, requireOwner, employeeController.updateEmployee);

// PATCH /api/employees/:employeeCode/status
router.patch('/:employeeCode/status', auth, requireOwner, employeeController.toggleEmployeeStatus);

// PATCH /api/employees/:employeeCode/reset-password  ✅ ถูกต้อง
router.patch('/:employeeCode/reset-password', auth, employeeController.resetPassword);

module.exports = router;
