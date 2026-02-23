const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboard.controller');

router.get('/summary', dashboardController.getSummary);

router.get('/revenue', dashboardController.getRevenueChart);

router.get('/revenue-drill', dashboardController.getRevenueDrill);

router.get('/top-products', dashboardController.getTopProducts);

router.get('/pending-orders', dashboardController.getPendingOrders);

router.get('/low-stock-chart', dashboardController.getLowStock);

router.get('/top-products-table', dashboardController.getTopProductsTable);

router.get('/order-status', dashboardController.getOrderStatusChart);

router.get("/top-reject-reasons", dashboardController.getTopRejectReasons);
module.exports = router;
