const express = require("express");
const router = express.Router();
const { auth } = require('../middleware/auth');
const stockController = require("../controllers/stockController");

router.post("/in",auth ,stockController.stockIn);
router.get("/transactions",auth , stockController.getTransactions);
router.post("/out",auth ,stockController.stockOut);
router.get("/:productId",auth ,stockController.getStockByProduct);
router.post("/adjust",auth , stockController.adjustStock);

module.exports = router;
