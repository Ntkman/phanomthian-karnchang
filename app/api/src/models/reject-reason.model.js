const mongoose = require("mongoose");

const rejectReasonSchema = new mongoose.Schema(
  {
    reason: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RejectReason", rejectReasonSchema);