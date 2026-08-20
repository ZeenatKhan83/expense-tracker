import { useState } from "react";
import BudgetForm from "./BudgetForm";
import ConfirmDialog from "./ConfirmDialog";
import CategoryIcon from "./CategoryIcon";

const formatCurrency = (num) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(num);

const STATUS_LABELS = { ok: "On track", warning: "75%+ used", critical: "90%+ used", exceeded: "Exceeded!" };

export default function BudgetsView({ budgets, loading, error, addBudget, editBudget, removeBudget, showToast }) {
  const [editingBudget, setEditingBudget] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const handleSubmit = async (data) => {
    try {
      if (editingBudget) {
        await editBudget(editingBudget._id, data);
        showToast("Budget updated!");
        setEditingBudget(null);
      } else {
        await addBudget(data);
        showToast("Budget added!");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    }
  };

  const handleDeleteConfirmed = async () => {
    try {
      await removeBudget(pendingDeleteId);
      showToast("Budget deleted.");
    } catch (err) {
      showToast("Failed to delete budget.", "error");
    } finally {
      setPendingDeleteId(null);
    }
  };

  return (
    <section className="budgets-view">
      <div className="content-grid">
        <BudgetForm onSubmit={handleSubmit} editingBudget={editingBudget} onCancelEdit={() => setEditingBudget(null)} />

        <div className="list-section">
          {error && <p className="status-message error-text">{error}</p>}

          {loading ? (
            <p className="status-message">Loading budgets...</p>
          ) : budgets.length === 0 ? (
            <p className="status-message">
              No budgets yet. Set a monthly limit for a category (or overall) to start tracking it.
            </p>
          ) : (
            <div className="budget-list">
              {budgets.map((b) => (
                <div key={b._id} className={`budget-card budget-card--${b.status}`}>
                  <div className="budget-card-top">
                    <div className="budget-card-title">
                      {b.category !== "Overall" && <CategoryIcon category={b.category} size={30} />}
                      <div>
                        <p className="budget-card-name">{b.category === "Overall" ? "🧮 Overall" : b.category}</p>
                        <span className={`budget-status-pill budget-status-pill--${b.status}`}>
                          {STATUS_LABELS[b.status]}
                        </span>
                      </div>
                    </div>
                    <div className="account-actions">
                      <button className="btn-icon" title="Edit" onClick={() => setEditingBudget(b)}>
                        ✏️
                      </button>
                      <button className="btn-icon" title="Delete" onClick={() => setPendingDeleteId(b._id)}>
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="budget-bar-track">
                    <div
                      className={`budget-bar-fill budget-bar-fill--${b.status}`}
                      style={{ width: `${Math.min(b.percentUsed, 100)}%` }}
                    />
                  </div>

                  <div className="budget-card-figures">
                    <span>
                      {formatCurrency(b.spent)} of {formatCurrency(b.amount)}
                    </span>
                    <span>{b.percentUsed}%</span>
                  </div>
                  <p className="budget-remaining">
                    {b.remaining >= 0
                      ? `${formatCurrency(b.remaining)} remaining this month`
                      : `${formatCurrency(Math.abs(b.remaining))} over budget`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {pendingDeleteId && (
        <ConfirmDialog
          message="Delete this budget? This won't affect any transactions."
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </section>
  );
}