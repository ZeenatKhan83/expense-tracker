import { useState, useEffect } from "react";
import { ACCOUNT_TYPES, ACCOUNT_ICONS } from "../utils/accountIcons";

const emptyForm = { name: "", type: "Cash", openingBalance: "" };

export default function AccountForm({ onSubmit, editingAccount, onCancelEdit }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingAccount) {
      setForm({ name: editingAccount.name, type: editingAccount.type, openingBalance: "" });
    } else {
      setForm(emptyForm);
    }
  }, [editingAccount]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Account name is required";
    if (!editingAccount && form.openingBalance !== "" && Number(form.openingBalance) < 0) {
      newErrors.openingBalance = "Opening balance cannot be negative";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = editingAccount
      ? { name: form.name, type: form.type }
      : { name: form.name, type: form.type, openingBalance: Number(form.openingBalance) || 0 };

    await onSubmit(payload);
    if (!editingAccount) setForm(emptyForm);
  };

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h3>{editingAccount ? "Edit Account" : "Add Account"}</h3>

      <div className="form-group">
        <label>Account Name</label>
        <input
          type="text"
          name="name"
          placeholder="e.g. HDFC Savings"
          value={form.name}
          onChange={handleChange}
        />
        {errors.name && <span className="error-text">{errors.name}</span>}
      </div>

      <div className="form-group">
        <label>Account Type</label>
        <select name="type" value={form.type} onChange={handleChange}>
          {ACCOUNT_TYPES.map((t) => (
            <option key={t} value={t}>
              {ACCOUNT_ICONS[t]} {t}
            </option>
          ))}
        </select>
      </div>

      {!editingAccount && (
        <div className="form-group">
          <label>Opening Balance (₹)</label>
          <input
            type="number"
            name="openingBalance"
            step="0.01"
            placeholder="0.00"
            value={form.openingBalance}
            onChange={handleChange}
          />
          {errors.openingBalance && <span className="error-text">{errors.openingBalance}</span>}
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingAccount ? "Save Changes" : "Add Account"}
        </button>
        {editingAccount && (
          <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}