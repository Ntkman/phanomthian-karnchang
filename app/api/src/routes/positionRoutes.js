const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/requireOwner');

const {
  getPositions,
  createPosition,
  updatePosition,
  deletePosition
} = require('../controllers/position.controller');

router.get('/', getPositions);
router.post('/', auth, requireOwner, createPosition);
router.put('/:id', auth, requireOwner, updatePosition);
router.delete('/:id', auth, requireOwner, deletePosition);

module.exports = router;
