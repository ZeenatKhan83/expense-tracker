import { useState } from "react";
import GoalForm from "./GoalForm";
import ConfirmDialog from "./ConfirmDialog";

const formatCurrency = (num) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(num);

export default function GoalsView({ goals, loading, error, addGoal, editGoal, removeGoal, contributeToGoal, showToast }) {
  const [editingGoal, setEditingGoal] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [contributionInputs, setContributionInputs] = useState({});

  const handleSubmit = async (data) => {
    try {
      if (editingGoal) {
        await editGoal(editingGoal._id, data);
        showToast("Goal updated!");
        setEditingGoal(null);
      } else {
        await addGoal(data);
        showToast("Goal added!");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    }
  };

  const handleDeleteConfirmed = async () => {
    try {
      await removeGoal(pendingDeleteId);
      showToast("Goal deleted.");
    } catch (err) {
      showToast("Failed to delete goal.", "error");
    } finally {
      setPendingDeleteId(null);
    }
  };

  const handleContribute = async (goalId) => {
    const amount = Number(contributionInputs[goalId]);
    if (!amount || amount <= 0) return;
    try {
      await contributeToGoal(goalId, amount);
      setContributionInputs((prev) => ({ ...prev, [goalId]: "" }));
      showToast("Contribution added!");
    } catch (err) {
      showToast("Failed to add contribution.", "error");
    }
  };

  return (
    <section className="goals-view">
      <div className="content-grid">
        <GoalForm onSubmit={handleSubmit} editingGoal={editingGoal} onCancelEdit={() => setEditingGoal(null)} />

        <div className="list-section">
          {error && <p className="status-message error-text">{error}</p>}

          {loading ? (
            <p className="status-message">Loading goals...</p>
          ) : goals.length === 0 ? (
            <p className="status-message">No goals yet. Add something you're saving up for!</p>
          ) : (
            <div className="goal-grid">
              {goals.map((g) => (
                <div key={g._id} className="goal-card">
                  <div className="goal-card-top">
                    <div>
                      <p className="goal-card-name">🏆 {g.name}</p>
                      {g.description && <p className="goal-card-description">{g.description}</p>}
                    </div>
                    <div className="account-actions">
                      <button className="btn-icon" title="Edit" onClick={() => setEditingGoal(g)}>
                        ✏️
                      </button>
                      <button className="btn-icon" title="Delete" onClick={() => setPendingDeleteId(g._id)}>
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="budget-bar-track">
                    <div className="goal-bar-fill" style={{ width: `${g.percentComplete}%` }} />
                  </div>
                  <div className="budget-card-figures">
                    <span>
                      {formatCurrency(g.currentAmount)} of {formatCurrency(g.targetAmount)}
                    </span>
                    <span>{g.percentComplete}%</span>
                  </div>

                  <p className="goal-card-required">
                    {g.remaining > 0
                      ? `Save ~${formatCurrency(g.requiredMonthlySaving)}/month to reach this by ${new Date(
                          g.deadline
                        ).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`
                      : "🎉 Goal reached!"}
                  </p>

                  <div className="goal-contribute-row">
                    <input
                      type="number"
                      placeholder="Add amount (₹)"
                      value={contributionInputs[g._id] || ""}
                      onChange={(e) => setContributionInputs((prev) => ({ ...prev, [g._id]: e.target.value }))}
                    />
                    <button className="btn btn-primary" onClick={() => handleContribute(g._id)}>
                      Add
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
          message="Delete this goal? This cannot be undone."
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </section>
  );
}