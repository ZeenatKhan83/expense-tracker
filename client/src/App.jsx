import { useState, useEffect } from "react";
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import InsightsView from "./components/InsightsView";
import TransactionForm from "./components/TransactionForm";
import Filters from "./components/Filters";
import TransactionList from "./components/TransactionList";
import AccountsView from "./components/AccountsView";
import BudgetsView from "./components/BudgetsView";
import RecurringView from "./components/RecurringView";
import GoalsView from "./components/GoalsView";
import ConfirmDialog from "./components/ConfirmDialog";
import Toast from "./components/Toast";
import AuthScreen from "./components/AuthScreen";
import LandingPage from "./components/LandingPage";
import useTransactions from "./hooks/useTransactions";
import useAccounts from "./hooks/useAccounts";
import useBudgets from "./hooks/useBudgets";
import useRecurring from "./hooks/useRecurring";
import useGoals from "./hooks/useGoals";
import { useAuth } from "./context/AuthContext";
import "./App.css";

function App() {
  const { user, logout } = useAuth();

  const {
    transactions,
    loading,
    error,
    filters,
    setFilters,
    addTransaction,
    editTransaction,
    removeTransaction,
    refetch: refetchTransactions,
  } = useTransactions(!!user);

  const {
    accounts,
    loading: accountsLoading,
    error: accountsError,
    addAccount,
    editAccount,
    removeAccount,
    refetchAccounts,
  } = useAccounts(!!user);

  const {
    budgets,
    loading: budgetsLoading,
    error: budgetsError,
    addBudget,
    editBudget,
    removeBudget,
    refetchBudgets,
  } = useBudgets(!!user);

  const {
    recurringItems,
    loading: recurringLoading,
    error: recurringError,
    addRecurring,
    editRecurring,
    removeRecurring,
    processRecurring,
  } = useRecurring(!!user);

  const {
    goals,
    loading: goalsLoading,
    error: goalsError,
    addGoal,
    editGoal,
    removeGoal,
    contributeToGoal,
  } = useGoals(!!user);

  const [activeView, setActiveView] = useState("dashboard");
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [toast, setToast] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const showToast = (message, type = "success") => setToast({ message, type });

  useEffect(() => {
    if (!user) return;
    processRecurring()
      .then((count) => {
        if (count > 0) {
          showToast(`${count} recurring transaction${count > 1 ? "s" : ""} added automatically.`);
          refetchTransactions();
          refetchAccounts();
          refetchBudgets();
        }
      })
      .catch(() => {});
  }, [user]);

    if (!user) {
    if (!showAuth) {
      return (
        <LandingPage
          onGetStarted={() => {
            setAuthMode("register");
            setShowAuth(true);
          }}
          onLogin={() => {
            setAuthMode("login");
            setShowAuth(true);
          }}
        />
      );
    }
    return <AuthScreen initialMode={authMode} onBack={() => setShowAuth(false)} />;
  }

  const handleFormSubmit = async (formData) => {
    try {
      if (editingTransaction) {
        await editTransaction(editingTransaction._id, formData);
        showToast("Transaction updated successfully!");
        setEditingTransaction(null);
      } else {
        await addTransaction(formData);
        showToast("Transaction added successfully!");
      }
      refetchAccounts();
      refetchBudgets();
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong. Please try again.", "error");
    }
  };

  const handleDeleteConfirmed = async () => {
    try {
      await removeTransaction(pendingDeleteId);
      showToast("Transaction deleted.");
      refetchAccounts();
      refetchBudgets();
    } catch (err) {
      showToast("Failed to delete transaction.", "error");
    } finally {
      setPendingDeleteId(null);
    }
  };

  const startEditing = (transaction) => {
    setEditingTransaction(transaction);
    setActiveView("transactions");
  };

  return (
    <div className="app-container">
      <Header userName={user.name} />
      <Navbar activeView={activeView} setActiveView={setActiveView} userName={user.name} onLogout={logout} />

      <main className="app-main fade-in" key={activeView}>
        {activeView === "dashboard" && <Dashboard transactions={transactions} accounts={accounts} />}

        {activeView === "insights" && <InsightsView transactions={transactions} />}

        {activeView === "accounts" && (
          <AccountsView
            accounts={accounts}
            loading={accountsLoading}
            error={accountsError}
            addAccount={addAccount}
            editAccount={editAccount}
            removeAccount={removeAccount}
            showToast={showToast}
          />
        )}

        {activeView === "budgets" && (
          <BudgetsView
            budgets={budgets}
            loading={budgetsLoading}
            error={budgetsError}
            addBudget={addBudget}
            editBudget={editBudget}
            removeBudget={removeBudget}
            showToast={showToast}
          />
        )}

        {activeView === "recurring" && (
          <RecurringView
            recurringItems={recurringItems}
            loading={recurringLoading}
            error={recurringError}
            accounts={accounts}
            addRecurring={addRecurring}
            editRecurring={editRecurring}
            removeRecurring={removeRecurring}
            showToast={showToast}
          />
        )}

        {activeView === "goals" && (
          <GoalsView
            goals={goals}
            loading={goalsLoading}
            error={goalsError}
            addGoal={addGoal}
            editGoal={editGoal}
            removeGoal={removeGoal}
            contributeToGoal={contributeToGoal}
            showToast={showToast}
          />
        )}

        {activeView === "transactions" && (
          <div className="content-grid">
            <TransactionForm
              onSubmit={handleFormSubmit}
              editingTransaction={editingTransaction}
              onCancelEdit={() => setEditingTransaction(null)}
              accounts={accounts}
            />

            <div className="list-section">
              <Filters filters={filters} setFilters={setFilters} />

              {error && <p className="status-message error-text">{error}</p>}

              <TransactionList
                transactions={transactions}
                loading={loading}
                onEdit={startEditing}
                onDelete={setPendingDeleteId}
              />
            </div>
          </div>
        )}
      </main>

      {pendingDeleteId && (
        <ConfirmDialog
          message="Are you sure you want to delete this transaction? This cannot be undone."
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;