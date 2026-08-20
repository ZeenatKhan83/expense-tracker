const RecurringTransaction = require("../models/RecurringTransaction");
const Transaction = require("../models/Transaction");
const Account = require("../models/Account");
const { applyTransactionEffect } = require("../utils/balanceHelper");
const { getNextOccurrence } = require("../utils/recurrenceHelper");

const getRecurring = async (req, res, next) => {
  try {
    const items = await RecurringTransaction.find({ user: req.user.id })
      .sort({ nextOccurrence: 1 })
      .populate("account", "name type");
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

const createRecurring = async (req, res, next) => {
  try {
    const { title, amount, type, category, account, frequency, startDate, endDate, notes } = req.body;

    const validAccount = await Account.findOne({ _id: account, user: req.user.id });
    if (!validAccount) {
      res.status(400);
      throw new Error("Invalid account selected");
    }

    const item = await RecurringTransaction.create({
      user: req.user.id,
      account,
      title,
      amount,
      type,
      category,
      frequency,
      nextOccurrence: startDate,
      endDate: endDate || undefined,
      notes,
    });

    await item.populate("account", "name type");
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    error.statusCode = error.statusCode || 400;
    next(error);
  }
};

const updateRecurring = async (req, res, next) => {
  try {
    const { title, amount, type, category, account, frequency, endDate, notes, active } = req.body;

    if (account) {
      const validAccount = await Account.findOne({ _id: account, user: req.user.id });
      if (!validAccount) {
        res.status(400);
        throw new Error("Invalid account selected");
      }
    }

    const item = await RecurringTransaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { title, amount, type, category, account, frequency, endDate, notes, active },
      { new: true, runValidators: true }
    ).populate("account", "name type");

    if (!item) {
      res.status(404);
      throw new Error("Recurring transaction not found");
    }

    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const deleteRecurring = async (req, res, next) => {
  try {
    const item = await RecurringTransaction.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!item) {
      res.status(404);
      throw new Error("Recurring transaction not found");
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

const processRecurring = async (req, res, next) => {
  try {
    const now = new Date();

    const dueItems = await RecurringTransaction.find({
      user: req.user.id,
      active: true,
      nextOccurrence: { $lte: now },
    });

    let createdCount = 0;

    for (const item of dueItems) {
      let iterations = 0;
      while (item.nextOccurrence <= now && iterations < 24) {
        if (item.endDate && item.nextOccurrence > item.endDate) {
          item.active = false;
          break;
        }

        const transaction = await Transaction.create({
          user: req.user.id,
          account: item.account,
          title: item.title,
          amount: item.amount,
          type: item.type,
          category: item.category,
          date: item.nextOccurrence,
          notes: item.notes
            ? `${item.notes} (auto-generated, recurring)`
            : "Auto-generated from a recurring transaction",
        });

        await applyTransactionEffect(transaction);
        createdCount++;

        item.nextOccurrence = getNextOccurrence(item.nextOccurrence, item.frequency);
        await item.save();
        iterations++;
      }
    }

    res.status(200).json({ success: true, count: createdCount });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRecurring, createRecurring, updateRecurring, deleteRecurring, processRecurring };