const express = require("express");
const router = express.Router();
const rejectReasonController = require("../controllers/rejectReason.controller");

router.get("/", rejectReasonController.getReasons);
router.post("/", rejectReasonController.createReason);
router.delete("/:id", rejectReasonController.deleteReason);

module.exports = router;