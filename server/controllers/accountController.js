const Account = require("../models/Account");
const Transaction = require("../models/Transaction");

const getAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.find({ user: req.user.id }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, count: accounts.length, data: accounts });
  } catch (error) {
    next(error);
  }
};

const createAccount = async (req, res, next) => {
  try {
    const { name, type, openingBalance, currency } = req.body;

    const account = await Account.create({
      user: req.user.id,
      name,
      type,
      balance: openingBalance || 0,
      currency: currency || "INR",
    });

    res.status(201).json({ success: true, data: account });
  } catch (error) {
    error.statusCode = 400;
    next(error);
  }
};

const updateAccount = async (req, res, next) => {
  try {
    const { name, type } = req.body;

    const account = await Account.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { name, type },
      { new: true, runValidators: true }
    );

    if (!account) {
      res.status(404);
      throw new Error("Account not found");
    }

    res.status(200).json({ success: true, data: account });
  } catch (error) {
    next(error);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({ _id: req.params.id, user: req.user.id });

    if (!account) {
      res.status(404);
      throw new Error("Account not found");
    }

    const hasTransactions = await Transaction.exists({
      user: req.user.id,
      $or: [{ account: account._id }, { toAccount: account._id }],
    });

    if (hasTransactions) {
      res.status(400);
      throw new Error(
        "This account has transactions linked to it. Delete or reassign those transactions first."
      );
    }

    await account.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAccounts, createAccount, updateAccount, deleteAccount };