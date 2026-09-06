const FEATURES = [
  {
    icon: "💳",
    title: "Multiple Accounts",
    desc: "Track Cash, Bank, UPI, and Credit Card balances separately, all in one place.",
  },
  {
    icon: "🔄",
    title: "Smart Transfers",
    desc: "Move money between your own accounts without it messing up your income or expense totals.",
  },
  {
    icon: "🎯",
    title: "Budgets That Warn You",
    desc: "Set a monthly limit per category and get an alert before you overspend, not after.",
  },
  {
    icon: "🔁",
    title: "Recurring Transactions",
    desc: "Set up salary, rent, and subscriptions once - never re-enter them by hand again.",
  },
  {
    icon: "🏆",
    title: "Savings Goals",
    desc: "Plan for what matters and see exactly how much to save each month to get there.",
  },
  {
    icon: "📊",
    title: "Insights & Analytics",
    desc: "Visual breakdowns of where your money actually goes, month over month.",
  },
];

export default function LandingPage({ onGetStarted, onLogin }) {
  return (
    <div className="landing-page">
      <div className="auth-bg-grid" aria-hidden="true"></div>
      <span className="coin coin-1" aria-hidden="true"></span>
      <span className="coin coin-2" aria-hidden="true"></span>
      <span className="coin coin-3" aria-hidden="true"></span>
      <span className="coin coin-4" aria-hidden="true"></span>
      <span className="coin coin-5" aria-hidden="true"></span>

      <header className="landing-nav">
        <div className="landing-nav-brand">
          <span className="landing-logo">💰</span>
          <span className="landing-brand-name">Expense Tracker</span>
        </div>
        <button className="btn btn-secondary landing-nav-login" onClick={onLogin}>
          Log In
        </button>
      </header>

      <section className="landing-hero">
        <h1>Take control of your money, one transaction at a time</h1>
        <p>
          Track income and expenses, manage multiple accounts, set budgets that actually warn
          you, and watch your savings goals come to life - all in one place.
        </p>
        <button className="btn btn-primary landing-hero-btn" onClick={onGetStarted}>
          Get Started Free
        </button>

        <div className="landing-hero-visual">
          <div className="landing-mock-card landing-mock-card--balance">
            <span>Total Balance</span>
            <strong>₹42,500</strong>
          </div>
          <div className="landing-mock-card landing-mock-card--chart">
            <div className="landing-mock-bars">
              <span style={{ height: "40%" }}></span>
              <span style={{ height: "70%" }}></span>
              <span style={{ height: "55%" }}></span>
              <span style={{ height: "90%" }}></span>
              <span style={{ height: "65%" }}></span>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-features">
        <h2>Everything you need to manage your money</h2>
        <div className="landing-feature-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="landing-feature-card">
              <span className="landing-feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-cta">
        <h2>Ready to see where your money really goes?</h2>
        <button className="btn btn-primary landing-hero-btn" onClick={onGetStarted}>
          Create Your Free Account
        </button>
      </section>

      <footer className="landing-footer">
        <p>💰 Expense Tracker · Built for people who want to actually understand their money</p>
      </footer>
    </div>
  );
}