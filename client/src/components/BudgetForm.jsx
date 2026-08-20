import { useState, useEffect } from "react";
import { CATEGORIES } from "../utils/categories";

const BUDGET_CATEGORIES = ["Overall", ...CATEGORIES];
const emptyForm = { category: "Overall", amount: "" };

export default function BudgetForm({ onSubmit, editingBudget, onCancelEdit }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingBudget) {
      setForm({ category: editingBudget.category, amount: editingBudget.amount });
    } else {
      setForm(emptyForm);
    }
  }, [editingBudget]);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    const newErrors = {};
    if (!form.amount || Number(form.amount) <= 0) newErrors.amount = "Budget amount must be greater than 0";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({ category: form.category, amount: Number(form.amount) });
    if (!editingBudget) setForm(emptyForm);
  };

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h3>{editingBudget ? "Edit Budget" : "Add Budget"}</h3>

      <div className="form-group">
        <label>Category</label>
        <select name="category" value={form.category} onChange={handleChange} disabled={!!editingBudget}>
          {BUDGET_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "Overall" ? "🧮 Overall (all spending)" : cat}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Monthly Limit (₹)</label>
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

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingBudget ? "Save Changes" : "Add Budget"}
        </button>
        {editingBudget && (
          <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}