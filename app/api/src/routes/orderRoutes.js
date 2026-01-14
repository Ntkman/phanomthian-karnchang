const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { requireOwner } = require('../middleware/requireOwner');

const orderController = require('../controllers/orders.controller');

// CREATE
router.post('/', orderController.createOrder);

// READ (list)
router.get('/', orderController.getOrders);

// READ (single)
router.get('/:id', orderController.getOrderById);

// UPDATE STATUS (confirm / cancel)
router.put('/:id', orderController.updateOrderStatus);

module.exports = router;
