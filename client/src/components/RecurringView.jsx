import { useState } from "react";
import RecurringForm from "./RecurringForm";
import ConfirmDialog from "./ConfirmDialog";
import CategoryIcon from "./CategoryIcon";
import { ACCOUNT_ICONS } from "../utils/accountIcons";

const formatCurrency = (num) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(num);

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const FREQUENCY_LABELS = { daily: "Daily", weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" };

export default function RecurringView({
  recurringItems,
  loading,
  error,
  accounts,
  addRecurring,
  editRecurring,
  removeRecurring,
  showToast,
}) {
  const [editingItem, setEditingItem] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const handleSubmit = async (data) => {
    try {
      if (editingItem) {
        await editRecurring(editingItem._id, data);
        showToast("Recurring transaction updated!");
        setEditingItem(null);
      } else {
        await addRecurring(data);
        showToast("Recurring transaction added!");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    }
  };

  const handleDeleteConfirmed = async () => {
    try {
      await removeRecurring(pendingDeleteId);
      showToast("Recurring transaction deleted.");
    } catch (err) {
      showToast("Failed to delete.", "error");
    } finally {
      setPendingDeleteId(null);
    }
  };

  const toggleActive = async (item) => {
    try {
      await editRecurring(item._id, { active: !item.active });
    } catch (err) {
      showToast("Failed to update.", "error");
    }
  };

  return (
    <section className="recurring-view">
      <div className="content-grid">
        <RecurringForm
          onSubmit={handleSubmit}
          editingItem={editingItem}
          onCancelEdit={() => setEditingItem(null)}
          accounts={accounts}
        />

        <div className="list-section">
          {error && <p className="status-message error-text">{error}</p>}

          {loading ? (
            <p className="status-message">Loading recurring transactions...</p>
          ) : recurringItems.length === 0 ? (
            <p className="status-message">
              No recurring transactions yet. Add things like salary, rent, or subscriptions so you
              don't have to re-enter them every month.
            </p>
          ) : (
            <div className="recurring-list">
              {recurringItems.map((item) => (
                <div key={item._id} className={`recurring-card ${!item.active ? "recurring-card--paused" : ""}`}>
                  <div className="recurring-card-main">
                    <CategoryIcon category={item.category} size={36} />
                    <div className="recurring-card-details">
                      <p className="recurring-card-title">{item.title}</p>
                      <p className="recurring-card-meta">
                        {FREQUENCY_LABELS[item.frequency]} · {ACCOUNT_ICONS[item.account?.type] || "📦"}{" "}
                        {item.account?.name} · Next: {formatDate(item.nextOccurrence)}
                      </p>
                    </div>
                    <span className={item.type === "income" ? "amount-positive" : "amount-negative"}>
                      {item.type === "income" ? "+" : "-"} {formatCurrency(item.amount)}
                    </span>
                  </div>

                  <div className="recurring-card-actions">
                    <button className="btn btn-secondary" onClick={() => toggleActive(item)}>
                      {item.active ? "⏸ Pause" : "▶ Resume"}
                    </button>
                    <button className="btn-icon" title="Edit" onClick={() => setEditingItem(item)}>
                      ✏️
                    </button>
                    <button className="btn-icon" title="Delete" onClick={() => setPendingDeleteId(item._id)}>
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {pendingDeleteId && (
        <ConfirmDialog
          message="Delete this recurring transaction? Past auto-generated transactions won't be removed."
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </section>
  );
}