const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/requireOwner');

const {
  getDivisions,
  createDivision,
  updateDivision,
  deleteDivision
} = require('../controllers/division.controller');

router.get('/', getDivisions);
router.post('/', auth, requireOwner, createDivision);
router.put('/:id', auth, requireOwner, updateDivision);
router.delete('/:id', auth, requireOwner, deleteDivision);

module.exports = router;
