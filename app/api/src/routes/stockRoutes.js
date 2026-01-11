const express = require("express");
const router = express.Router();
const stockController = require("../controllers/stockController");

router.post("/in", stockController.stockIn);
router.get("/transactions", stockController.getTransactions);
router.post("/out", stockController.stockOut);
router.get("/:productId", stockController.getStockByProduct);
router.post("/adjust", stockController.adjustStock);

module.exports = router;
