import { useState, useEffect } from "react";

const emptyForm = { name: "", targetAmount: "", deadline: "", description: "" };

export default function GoalForm({ onSubmit, editingGoal, onCancelEdit }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingGoal) {
      setForm({
        name: editingGoal.name,
        targetAmount: editingGoal.targetAmount,
        deadline: editingGoal.deadline.slice(0, 10),
        description: editingGoal.description || "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingGoal]);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Goal name is required";
    if (!form.targetAmount || Number(form.targetAmount) <= 0)
      newErrors.targetAmount = "Target amount must be greater than 0";
    if (!form.deadline) newErrors.deadline = "Deadline is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      name: form.name,
      targetAmount: Number(form.targetAmount),
      deadline: form.deadline,
      description: form.description,
    });
    if (!editingGoal) setForm(emptyForm);
  };

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h3>{editingGoal ? "Edit Goal" : "Add Goal"}</h3>

      <div className="form-group">
        <label>Goal Name</label>
        <input type="text" name="name" placeholder="e.g. Buy Laptop" value={form.name} onChange={handleChange} />
        {errors.name && <span className="error-text">{errors.name}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Target Amount (₹)</label>
          <input type="number" name="targetAmount" step="0.01" placeholder="0.00" value={form.targetAmount} onChange={handleChange} />
          {errors.targetAmount && <span className="error-text">{errors.targetAmount}</span>}
        </div>
        <div className="form-group">
          <label>Deadline</label>
          <input type="date" name="deadline" value={form.deadline} onChange={handleChange} />
          {errors.deadline && <span className="error-text">{errors.deadline}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Description (optional)</label>
        <input type="text" name="description" placeholder="Any extra details" value={form.description} onChange={handleChange} />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingGoal ? "Save Changes" : "Add Goal"}
        </button>
        {editingGoal && (
          <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}