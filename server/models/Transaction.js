const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: [true, "An account is required"],
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: function () {
        return this.type === "transfer";
      },
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [50, "Title cannot be more than 50 characters"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    type: {
      type: String,
      required: true,
      enum: {
        values: ["income", "expense", "transfer"],
        message: "Type must be 'income', 'expense', or 'transfer'",
      },
    },
    category: {
      type: String,
      required: function () {
        return this.type !== "transfer";
      },
      enum: [
        "Food",
        "Travel",
        "Shopping",
        "Bills",
        "Salary",
        "Education",
        "Entertainment",
        "Health",
        "Other",
      ],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, "Notes cannot be more than 200 characters"],
      default: "",
    },
  },
  {
      timestamps: true,
  }
);
module.exports = mongoose.model("Transaction", transactionSchema);
