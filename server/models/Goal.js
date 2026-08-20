const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: [true, "Goal name is required"], trim: true, maxlength: 50 },
    targetAmount: { type: Number, required: [true, "Target amount is required"], min: [0.01, "Target amount must be greater than 0"] },
    currentAmount: { type: Number, default: 0, min: [0, "Current amount cannot be negative"] },
    deadline: { type: Date, required: [true, "Deadline is required"] },
    description: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Goal", goalSchema);