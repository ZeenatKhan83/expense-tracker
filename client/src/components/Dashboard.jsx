import StatCard from "./StatCard";
import CategoryIcon from "./CategoryIcon";
import { getCategoryStyle } from "../utils/categoryStyles";

const formatCurrency = (num) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

export default function Dashboard({ transactions, accounts = [] }) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance =
    accounts.length > 0
      ? accounts.reduce((sum, acc) => sum + acc.balance, 0)
      : totalIncome - totalExpense;

  const spendPercent =
    totalIncome > 0 ? Math.min((totalExpense / totalIncome) * 100, 100) : 0;

  const expenseByCategory = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      expenseByCategory[t.category] =
        (expenseByCategory[t.category] || 0) + t.amount;
    });
  const topCategoryEntry = Object.entries(expenseByCategory).sort(
    (a, b) => b[1] - a[1]
  )[0];
  const topCategory = topCategoryEntry ? topCategoryEntry[0] : null;
  const topCategoryAmount = topCategoryEntry ? topCategoryEntry[1] : 0;

  const recent = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - spendPercent / 100);

  return (
    <section className="dashboard">
      <div className="stat-grid">
        <StatCard
          label="Total Balance"
          rawValue={balance}
          formatter={formatCurrency}
          icon="🏦"
          variant={balance >= 0 ? "positive" : "negative"}
          featured
        />
        <StatCard
          label="Total Income"
          rawValue={totalIncome}
          formatter={formatCurrency}
          icon="📈"
          variant="positive"
        />
        <StatCard
          label="Total Expense"
          rawValue={totalExpense}
          formatter={formatCurrency}
          icon="📉"
          variant="negative"
        />
        <StatCard
          label="Transactions"
          rawValue={transactions.length}
          formatter={(v) => Math.round(v)}
          icon="🧾"
          variant="neutral"
        />
      </div>

      <div className="dashboard-grid">
        {/* Monthly Overview with ring */}
        <div className="overview-card">
          <div className="overview-card-header">
            <h3>Monthly Overview</h3>
            <span className={`trend-chip ${spendPercent >= 80 ? "trend-chip--warning" : "trend-chip--good"}`}>
              {spendPercent >= 80 ? "⚠ High spend" : "✓ On track"}
            </span>
          </div>
          <div className="overview-body">
            <div className="progress-ring-wrapper">
              <svg width="130" height="130" viewBox="0 0 130 130">
                <circle
                  cx="65"
                  cy="65"
                  r={radius}
                  className="progress-ring-bg"
                  strokeWidth="14"
                  fill="none"
                />
                <circle
                  cx="65"
                  cy="65"
                  r={radius}
                  className="progress-ring-fill"
                  strokeWidth="14"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  transform="rotate(-90 65 65)"
                />
              </svg>
              <div className="progress-ring-label">
                <span className="progress-ring-value">
                  {Math.round(spendPercent)}%
                </span>
                <span className="progress-ring-caption">of income spent</span>
              </div>
            </div>

            <div className="overview-figures">
              <div>
                <span className="overview-figure-label">Spent</span>
                <h4 className="overview-figure-value overview-figure--negative">
                  {formatCurrency(totalExpense)}
                </h4>
              </div>
              <div>
                <span className="overview-figure-label">Income</span>
                <h4 className="overview-figure-value overview-figure--positive">
                  {formatCurrency(totalIncome)}
                </h4>
              </div>
              {topCategory && (
                <div className="overview-top-category">
                  <CategoryIcon category={topCategory} size={30} />
                  <div>
                    <span className="overview-figure-label">Top Category</span>
                    <p
                      className="overview-top-category-name"
                      style={{ color: getCategoryStyle(topCategory).color }}
                    >
                      {topCategory} · {formatCurrency(topCategoryAmount)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent transactions */}
        <div className="recent-section">
          <h3>Recent Transactions</h3>
          {recent.length === 0 ? (
            <p className="status-message">
              No transactions yet. Add your first one!
            </p>
          ) : (
            <ul className="recent-list">
              {recent.map((t) => (
                <li key={t._id} className="recent-item">
                  <CategoryIcon category={t.category} size={36} />
                  <div className="recent-details">
                    <span className="recent-title">{t.title}</span>
                    <span className="recent-date">{formatDate(t.date)}</span>
                  </div>
                  <span
                    className={
                      t.type === "income" ? "amount-positive" : "amount-negative"
                    }
                  >
                    {t.type === "income" ? "+" : "−"} {formatCurrency(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}