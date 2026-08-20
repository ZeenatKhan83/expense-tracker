const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Account name is required"],
      trim: true,
      maxlength: [40, "Account name cannot be more than 40 characters"],
    },
    type: {
      type: String,
      required: true,
      enum: ["Cash", "Bank Account", "UPI", "Credit Card", "Savings Account", "Other"],
      default: "Cash",
    },
    balance: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "INR",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Account", accountSchema);