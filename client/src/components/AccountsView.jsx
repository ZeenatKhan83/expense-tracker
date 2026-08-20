import { useState } from "react";
import AccountForm from "./AccountForm";
import ConfirmDialog from "./ConfirmDialog";
import { ACCOUNT_ICONS } from "../utils/accountIcons";

const formatCurrency = (num) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);

export default function AccountsView({
  accounts,
  loading,
  error,
  addAccount,
  editAccount,
  removeAccount,
  showToast,
}) {
  const [editingAccount, setEditingAccount] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const handleSubmit = async (data) => {
    try {
      if (editingAccount) {
        await editAccount(editingAccount._id, data);
        showToast("Account updated!");
        setEditingAccount(null);
      } else {
        await addAccount(data);
        showToast("Account added!");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong.", "error");
    }
  };

  const handleDeleteConfirmed = async () => {
    try {
      await removeAccount(pendingDeleteId);
      showToast("Account deleted.");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete account.", "error");
    } finally {
      setPendingDeleteId(null);
    }
  };

  return (
    <section className="accounts-view">
      <div className="content-grid">
        <AccountForm
          onSubmit={handleSubmit}
          editingAccount={editingAccount}
          onCancelEdit={() => setEditingAccount(null)}
        />

        <div className="list-section">
          {error && <p className="status-message error-text">{error}</p>}

          {loading ? (
            <p className="status-message">Loading accounts...</p>
          ) : accounts.length === 0 ? (
            <p className="status-message">
              No accounts yet. Add your first one, like "Cash" or "Bank Account" - you'll need at
              least one before you can add transactions.
            </p>
          ) : (
            <div className="account-grid">
              {accounts.map((acc) => (
                <div key={acc._id} className="account-card">
                  <div className="account-card-header">
                    <span className="account-card-icon">{ACCOUNT_ICONS[acc.type] || "📦"}</span>
                    <div className="account-actions">
                      <button className="btn-icon" title="Edit" onClick={() => setEditingAccount(acc)}>
                        ✏️
                      </button>
                      <button
                        className="btn-icon"
                        title="Delete"
                        onClick={() => setPendingDeleteId(acc._id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <p className="account-card-name">{acc.name}</p>
                  <p className="account-card-type">{acc.type}</p>
                  <p className={`account-card-balance ${acc.balance < 0 ? "amount-negative" : ""}`}>
                    {formatCurrency(acc.balance)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {pendingDeleteId && (
        <ConfirmDialog
          message="Delete this account? This only works if it has no transactions linked to it."
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </section>
  );
}