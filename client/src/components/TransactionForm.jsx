import { useState, useEffect } from "react";
import { CATEGORIES } from "../utils/categories";
import { getCategoryStyle } from "../utils/categoryStyles";
import { ACCOUNT_ICONS } from "../utils/accountIcons";

const emptyForm = {
  title: "",
  amount: "",
  type: "expense",
  category: "Food",
  date: new Date().toISOString().slice(0, 10),
  notes: "",
  account: "",
  toAccount: "",
};

export default function TransactionForm({ onSubmit, editingTransaction, onCancelEdit, accounts }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        title: editingTransaction.title,
        amount: editingTransaction.amount,
        type: editingTransaction.type,
        category: editingTransaction.category || "Food",
        date: editingTransaction.date.slice(0, 10),
        notes: editingTransaction.notes || "",
        account: editingTransaction.account?._id || editingTransaction.account || "",
        toAccount: editingTransaction.toAccount?._id || editingTransaction.toAccount || "",
      });
    } else {
      setForm({ ...emptyForm, account: accounts[0]?._id || "" });
    }
  }, [editingTransaction, accounts]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const setType = (type) => setForm((prev) => ({ ...prev, type }));

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    if (!form.amount || Number(form.amount) <= 0) newErrors.amount = "Amount must be a positive number";
    if (!form.date) newErrors.date = "Date is required";
    if (!form.account) newErrors.account = "Please select an account";
    if (form.type === "transfer") {
      if (!form.toAccount) newErrors.toAccount = "Please select a destination account";
      else if (form.toAccount === form.account) newErrors.toAccount = "Choose a different destination account";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title,
      amount: Number(form.amount),
      type: form.type,
      date: form.date,
      notes: form.notes,
      account: form.account,
    };
    if (form.type === "transfer") {
      payload.toAccount = form.toAccount;
    } else {
      payload.category = form.category;
    }

    await onSubmit(payload);
    if (!editingTransaction) setForm({ ...emptyForm, account: form.account });
  };

  if (accounts.length === 0) {
    return (
      <div className="transaction-form">
        <h3>Add Transaction</h3>
        <p className="status-message">
          You need at least one account first. Head to the "💳 Accounts" tab and add one (like
          "Cash" or "Bank Account").
        </p>
      </div>
    );
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h3>{editingTransaction ? "Edit Transaction" : "Add Transaction"}</h3>

      <div className="form-row">
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            name="title"
            placeholder="e.g. Grocery shopping"
            value={form.title}
            onChange={handleChange}
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label>Amount (₹)</label>
          <input
            type="number"
            name="amount"
            step="0.01"
            placeholder="0.00"
            value={form.amount}
            onChange={handleChange}
          />
          {errors.amount && <span className="error-text">{errors.amount}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Type</label>
        <div className="type-toggle type-toggle--three">
          <button
            type="button"
            className={`type-btn type-btn--expense ${form.type === "expense" ? "type-btn--active" : ""}`}
            onClick={() => setType("expense")}
          >
            💸 Expense
          </button>
          <button
            type="button"
            className={`type-btn type-btn--income ${form.type === "income" ? "type-btn--active" : ""}`}
            onClick={() => setType("income")}
          >
            💰 Income
          </button>
          <button
            type="button"
            className={`type-btn type-btn--transfer ${form.type === "transfer" ? "type-btn--active" : ""}`}
            onClick={() => setType("transfer")}
          >
            🔄 Transfer
          </button>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>{form.type === "transfer" ? "From Account" : "Account"}</label>
          <select name="account" value={form.account} onChange={handleChange}>
            {accounts.map((acc) => (
              <option key={acc._id} value={acc._id}>
                {ACCOUNT_ICONS[acc.type] || "📦"} {acc.name}
              </option>
            ))}
          </select>
          {errors.account && <span className="error-text">{errors.account}</span>}
        </div>

        {form.type === "transfer" ? (
          <div className="form-group">
            <label>To Account</label>
            <select name="toAccount" value={form.toAccount} onChange={handleChange}>
              <option value="">Select account...</option>
              {accounts
                .filter((a) => a._id !== form.account)
                .map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {ACCOUNT_ICONS[acc.type] || "📦"} {acc.name}
                  </option>
                ))}
            </select>
            {errors.toAccount && <span className="error-text">{errors.toAccount}</span>}
          </div>
        ) : (
          <div className="form-group">
            <label>Category</label>
            <div className="category-select-wrapper">
              <span
                className="category-dot"
                style={{ backgroundColor: getCategoryStyle(form.category).color }}
              />
              <select name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Date</label>
          <input type="date" name="date" value={form.date} onChange={handleChange} />
          {errors.date && <span className="error-text">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label>Notes (optional)</label>
          <input
            type="text"
            name="notes"
            placeholder="Any extra details"
            value={form.notes}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingTransaction ? "Save Changes" : "Add Transaction"}
        </button>
        {editingTransaction && (
          <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}