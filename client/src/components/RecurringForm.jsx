import { useState, useEffect } from "react";
import { CATEGORIES } from "../utils/categories";
import { getCategoryStyle } from "../utils/categoryStyles";
import { ACCOUNT_ICONS } from "../utils/accountIcons";

const emptyForm = {
  title: "",
  amount: "",
  type: "expense",
  category: "Food",
  account: "",
  frequency: "monthly",
  startDate: new Date().toISOString().slice(0, 10),
  endDate: "",
  notes: "",
};

export default function RecurringForm({ onSubmit, editingItem, onCancelEdit, accounts }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingItem) {
      setForm({
        title: editingItem.title,
        amount: editingItem.amount,
        type: editingItem.type,
        category: editingItem.category,
        account: editingItem.account?._id || editingItem.account || "",
        frequency: editingItem.frequency,
        startDate: editingItem.nextOccurrence.slice(0, 10),
        endDate: editingItem.endDate ? editingItem.endDate.slice(0, 10) : "",
        notes: editingItem.notes || "",
      });
    } else {
      setForm({ ...emptyForm, account: accounts[0]?._id || "" });
    }
  }, [editingItem, accounts]);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const setType = (type) => setForm((prev) => ({ ...prev, type }));

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    if (!form.amount || Number(form.amount) <= 0) newErrors.amount = "Amount must be a positive number";
    if (!form.account) newErrors.account = "Please select an account";
    if (!editingItem && !form.startDate) newErrors.startDate = "Start date is required";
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
      category: form.category,
      account: form.account,
      frequency: form.frequency,
      endDate: form.endDate || undefined,
      notes: form.notes,
    };
    if (!editingItem) payload.startDate = form.startDate;

    await onSubmit(payload);
    if (!editingItem) setForm({ ...emptyForm, account: form.account });
  };

  if (accounts.length === 0) {
    return (
      <div className="transaction-form">
        <h3>Add Recurring Transaction</h3>
        <p className="status-message">
          You need at least one account first. Head to the "💳 Accounts" tab and add one.
        </p>
      </div>
    );
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h3>{editingItem ? "Edit Recurring Transaction" : "Add Recurring Transaction"}</h3>

      <div className="form-row">
        <div className="form-group">
          <label>Title</label>
          <input type="text" name="title" placeholder="e.g. Monthly Rent" value={form.title} onChange={handleChange} />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>
        <div className="form-group">
          <label>Amount (₹)</label>
          <input type="number" name="amount" step="0.01" placeholder="0.00" value={form.amount} onChange={handleChange} />
          {errors.amount && <span className="error-text">{errors.amount}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Type</label>
        <div className="type-toggle">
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
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Account</label>
          <select name="account" value={form.account} onChange={handleChange}>
            {accounts.map((acc) => (
              <option key={acc._id} value={acc._id}>
                {ACCOUNT_ICONS[acc.type] || "📦"} {acc.name}
              </option>
            ))}
          </select>
          {errors.account && <span className="error-text">{errors.account}</span>}
        </div>
        <div className="form-group">
          <label>Category</label>
          <div className="category-select-wrapper">
            <span className="category-dot" style={{ backgroundColor: getCategoryStyle(form.category).color }} />
            <select name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Frequency</label>
          <select name="frequency" value={form.frequency} onChange={handleChange}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
        {!editingItem && (
          <div className="form-group">
            <label>Start Date</label>
            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} />
            {errors.startDate && <span className="error-text">{errors.startDate}</span>}
          </div>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>End Date (optional)</label>
          <input type="date" name="endDate" value={form.endDate} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Notes (optional)</label>
          <input type="text" name="notes" placeholder="Any extra details" value={form.notes} onChange={handleChange} />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingItem ? "Save Changes" : "Add Recurring Transaction"}
        </button>
        {editingItem && (
          <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}