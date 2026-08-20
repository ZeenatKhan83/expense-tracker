const Transaction = require("../models/Transaction");
const Account = require("../models/Account");
const { applyTransactionEffect, reverseTransactionEffect } = require("../utils/balanceHelper");

async function assertOwnedAccount(accountId, userId) {
  const account = await Account.findOne({ _id: accountId, user: userId });
  return account;
}

const getTransactions = async (req, res, next) => {
  try {
    const { search, type, category, date, sort, account } = req.query;
    const filter = { user: req.user.id };

    if (search) filter.title = { $regex: search, $options: "i" };
    if (type && type !== "all") filter.type = type;
    if (category && category !== "all") filter.category = category;
    if (account && account !== "all") filter.account = account;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    let sortOption = { date: -1 };
    if (sort === "oldest") sortOption = { date: 1 };
    if (sort === "highest") sortOption = { amount: -1 };
    if (sort === "lowest") sortOption = { amount: 1 };

    const transactions = await Transaction.find(filter)
      .sort(sortOption)
      .populate("account", "name type")
      .populate("toAccount", "name type");

    res.status(200).json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    next(error);
  }
};

const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id })
      .populate("account", "name type")
      .populate("toAccount", "name type");

    if (!transaction) {
      res.status(404);
      throw new Error("Transaction not found");
    }

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

const createTransaction = async (req, res, next) => {
  try {
    const { title, amount, type, category, date, notes, account, toAccount } = req.body;

    const sourceAccount = await assertOwnedAccount(account, req.user.id);
    if (!sourceAccount) {
      res.status(400);
      throw new Error("Invalid account selected");
    }

    let toAccountId;
    if (type === "transfer") {
      if (!toAccount) {
        res.status(400);
        throw new Error("A destination account is required for transfers");
      }
      if (String(account) === String(toAccount)) {
        res.status(400);
        throw new Error("Cannot transfer to the same account");
      }
      const destinationAccount = await assertOwnedAccount(toAccount, req.user.id);
      if (!destinationAccount) {
        res.status(400);
        throw new Error("Invalid destination account selected");
      }
      toAccountId = toAccount;
    }

    const transaction = await Transaction.create({
      user: req.user.id,
      title,
      amount,
      type,
      category: type === "transfer" ? undefined : category,
      date,
      notes,
      account,
      toAccount: toAccountId,
    });

    await applyTransactionEffect(transaction);

    await transaction.populate([
      { path: "account", select: "name type" },
      { path: "toAccount", select: "name type" },
    ]);

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    error.statusCode = error.statusCode || 400;
    next(error);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const existing = await Transaction.findOne({ _id: req.params.id, user: req.user.id });
    if (!existing) {
      res.status(404);
      throw new Error("Transaction not found");
    }

    const { title, amount, type, category, date, notes, account, toAccount } = req.body;

    if (account) {
      const validAccount = await assertOwnedAccount(account, req.user.id);
      if (!validAccount) {
        res.status(400);
        throw new Error("Invalid account selected");
      }
    }

    if (type === "transfer") {
      if (!toAccount) {
        res.status(400);
        throw new Error("A destination account is required for transfers");
      }
      if (String(account) === String(toAccount)) {
        res.status(400);
        throw new Error("Cannot transfer to the same account");
      }
      const validToAccount = await assertOwnedAccount(toAccount, req.user.id);
      if (!validToAccount) {
        res.status(400);
        throw new Error("Invalid destination account selected");
      }
    }

    await reverseTransactionEffect(existing);

    existing.title = title ?? existing.title;
    existing.amount = amount ?? existing.amount;
    existing.type = type ?? existing.type;
    existing.category = type === "transfer" ? undefined : category ?? existing.category;
    existing.date = date ?? existing.date;
    existing.notes = notes ?? existing.notes;
    existing.account = account ?? existing.account;
    existing.toAccount = type === "transfer" ? toAccount : undefined;

    await existing.save();
    await applyTransactionEffect(existing);

    await existing.populate([
      { path: "account", select: "name type" },
      { path: "toAccount", select: "name type" },
    ]);

    res.status(200).json({ success: true, data: existing });
  } catch (error) {
    next(error);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id });

    if (!transaction) {
      res.status(404);
      throw new Error("Transaction not found");
    }

    await reverseTransactionEffect(transaction);
    await transaction.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};