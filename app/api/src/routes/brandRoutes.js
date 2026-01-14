const express = require("express");
const router = express.Router();
const brandController = require("../controllers/brandController");

// POST
router.post("/", brandController.createBrand);

// GET
router.get("/", brandController.getBrands);

// DELETE
router.delete("/", brandController.deleteBrand);

module.exports = router;
