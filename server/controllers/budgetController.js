const mongoose = require("mongoose");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

const getBudgets = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ user: req.user.id }).sort({ createdAt: 1 });

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const spendingByCategory = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          type: "expense",
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
    ]);

    const spendMap = {};
    let overallSpend = 0;
    spendingByCategory.forEach((row) => {
      spendMap[row._id] = row.total;
      overallSpend += row.total;
    });

    const budgetsWithProgress = budgets.map((b) => {
      const spent = b.category === "Overall" ? overallSpend : spendMap[b.category] || 0;
      const percentUsed = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0;
      const remaining = b.amount - spent;

      let status = "ok";
      if (percentUsed >= 100) status = "exceeded";
      else if (percentUsed >= 90) status = "critical";
      else if (percentUsed >= 75) status = "warning";

      return { _id: b._id, category: b.category, amount: b.amount, spent, remaining, percentUsed, status };
    });

    res.status(200).json({ success: true, data: budgetsWithProgress });
  } catch (error) {
    next(error);
  }
};

const createBudget = async (req, res, next) => {
  try {
    const { category, amount } = req.body;
    const budget = await Budget.create({ user: req.user.id, category, amount });
    res.status(201).json({ success: true, data: budget });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400);
      error.message = `You already have a budget for "${req.body.category}". Edit it instead.`;
    } else {
      error.statusCode = error.statusCode || 400;
    }
    next(error);
  }
};

const updateBudget = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { amount },
      { new: true, runValidators: true }
    );
    if (!budget) {
      res.status(404);
      throw new Error("Budget not found");
    }
    res.status(200).json({ success: true, data: budget });
  } catch (error) {
    next(error);
  }
};

const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!budget) {
      res.status(404);
      throw new Error("Budget not found");
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget };