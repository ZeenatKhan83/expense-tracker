export default function Navbar({ activeView, setActiveView, userName, onLogout }) {
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "🏠" },
    { id: "accounts", label: "Accounts", icon: "💳" },
    { id: "transactions", label: "Transactions", icon: "🧾" },
    { id: "budgets", label: "Budgets", icon: "🎯" },
    { id: "recurring", label: "Recurring", icon: "🔁" },
    { id: "goals", label: "Goals", icon: "🏆" },
    { id: "insights", label: "Insights", icon: "📊" },
  ];

  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-logo">💰</span>
        <span className="sidebar-brand-name">RupeeFlow</span>
      </div>

      <div className="sidebar-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`sidebar-tab ${activeView === tab.id ? "sidebar-tab--active" : ""}`}
            onClick={() => setActiveView(tab.id)}
          >
            <span className="sidebar-tab-icon">{tab.icon}</span>
            <span className="sidebar-tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <span className="sidebar-user-avatar">{userName?.[0]?.toUpperCase() || "U"}</span>
          <span className="sidebar-user-name">{userName}</span>
        </div>
        <button className="sidebar-logout" title="Log out" onClick={onLogout}>
          🚪
        </button>
      </div>
    </nav>
  );
}