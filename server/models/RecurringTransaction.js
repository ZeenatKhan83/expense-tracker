const mongoose = require("mongoose");

const recurringTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: [true, "An account is required"] },
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 50 },
    amount: { type: Number, required: [true, "Amount is required"], min: [0.01, "Amount must be greater than 0"] },
    type: { type: String, required: true, enum: ["income", "expense"] },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Food", "Travel", "Shopping", "Bills", "Salary", "Education", "Entertainment", "Health", "Other"],
    },
    frequency: { type: String, required: true, enum: ["daily", "weekly", "monthly", "yearly"], default: "monthly" },
    nextOccurrence: { type: Date, required: true },
    endDate: { type: Date },
    notes: { type: String, trim: true, maxlength: 200 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RecurringTransaction", recurringTransactionSchema);