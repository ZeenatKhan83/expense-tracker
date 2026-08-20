const Account = require("../models/Account");

async function applyTransactionEffect(transaction) {
  if (transaction.type === "income") {
    await Account.findByIdAndUpdate(transaction.account, { $inc: { balance: transaction.amount } });
  } else if (transaction.type === "expense") {
    await Account.findByIdAndUpdate(transaction.account, { $inc: { balance: -transaction.amount } });
  } else if (transaction.type === "transfer") {
    await Account.findByIdAndUpdate(transaction.account, { $inc: { balance: -transaction.amount } });
    await Account.findByIdAndUpdate(transaction.toAccount, { $inc: { balance: transaction.amount } });
  }
}

async function reverseTransactionEffect(transaction) {
  if (transaction.type === "income") {
    await Account.findByIdAndUpdate(transaction.account, { $inc: { balance: -transaction.amount } });
  } else if (transaction.type === "expense") {
    await Account.findByIdAndUpdate(transaction.account, { $inc: { balance: transaction.amount } });
  } else if (transaction.type === "transfer") {
    await Account.findByIdAndUpdate(transaction.account, { $inc: { balance: transaction.amount } });
    await Account.findByIdAndUpdate(transaction.toAccount, { $inc: { balance: -transaction.amount } });
  }
}

module.exports = { applyTransactionEffect, reverseTransactionEffect };