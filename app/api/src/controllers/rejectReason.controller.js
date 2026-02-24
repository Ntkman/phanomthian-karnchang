const RejectReason = require('../models/reject-reason.model');

/* =========================
   GET ALL REASONS
========================= */
exports.getReasons = async (req, res) => {
  try {
    const reasons = await RejectReason.find({ isActive: true })
      .sort({ createdAt: 1 });

    res.json(reasons);
  } catch (error) {
    res.status(500).json({ message: "ดึงเหตุผลไม่สำเร็จ", error: error.message });
  }
};

/* =========================
   CREATE REASON
========================= */
exports.createReason = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: "กรุณากรอกเหตุผล" });
    }

    const newReason = new RejectReason({ reason });
    await newReason.save();

    res.status(201).json(newReason);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "เหตุผลนี้มีอยู่แล้ว" });
    }
    res.status(500).json({ message: "สร้างเหตุผลไม่สำเร็จ", error: error.message });
  }
};

/* =========================
   DELETE REASON (Soft Delete)
========================= */
exports.deleteReason = async (req, res) => {
  try {
    const reason = await RejectReason.findById(req.params.id);

    if (!reason) {
      return res.status(404).json({ message: "ไม่พบเหตุผลนี้" });
    }

    reason.isActive = false;
    await reason.save();

    res.json({ message: "ลบเหตุผลสำเร็จ" });
  } catch (error) {
    res.status(500).json({ message: "ลบเหตุผลไม่สำเร็จ", error: error.message });
  }
};