import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { getCategoryStyle } from "../utils/categoryStyles";
import CategoryIcon from "./CategoryIcon";

const formatCurrency = (num) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);

export default function InsightsView({ transactions }) {
  const expenseByCategory = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    });

  const pieData = Object.entries(expenseByCategory).map(([category, amount]) => ({
    name: category,
    value: amount,
    color: getCategoryStyle(category).color,
  }));

  const totalExpense = pieData.reduce((sum, d) => sum + d.value, 0);

  const monthlyTotals = {};
  transactions.forEach((t) => {
    const monthKey = new Date(t.date).toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    });
    if (!monthlyTotals[monthKey]) monthlyTotals[monthKey] = { month: monthKey, income: 0, expense: 0 };
    monthlyTotals[monthKey][t.type] += t.amount;
  });
  const barData = Object.values(monthlyTotals).sort(
    (a, b) => new Date("1 " + a.month) - new Date("1 " + b.month)
  );

  if (transactions.length === 0) {
    return (
      <p className="status-message">
        No data yet to show insights. Add a few transactions first!
      </p>
    );
  }

  return (
    <section className="insights">
      <div className="insights-grid">
        <div className="chart-card">
          <h3>Spending by Category</h3>
          {pieData.length === 0 ? (
            <p className="status-message">No expenses recorded yet.</p>
          ) : (
            <>
              <div className="donut-wrapper">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={2}
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                   <Tooltip
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{
                        background: "#ffffff",
                        border: "1px solid #e4e9f2",
                        borderRadius: 12,
                        color: "#1e2a44",
                      }}
                      itemStyle={{ color: "#1e2a44" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center-label">
                  <span className="donut-total">{formatCurrency(totalExpense)}</span>
                  <span className="donut-caption">Total Spent</span>
                </div>
              </div>

             <ul className="category-legend">
                {pieData
                  .sort((a, b) => b.value - a.value)
                  .map((entry) => {
                    const percent = totalExpense > 0 ? (entry.value / totalExpense) * 100 : 0;
                    return (
                      <li key={entry.name} className="category-legend-item">
                        <CategoryIcon category={entry.name} size={30} />
                        <div className="legend-text">
                          <div className="legend-top-row">
                            <span className="legend-name">{entry.name}</span>
                            <span className="legend-value">{formatCurrency(entry.value)}</span>
                          </div>
                          <div className="legend-bar-track">
                            <div
                              className="legend-bar-fill"
                              style={{ width: `${percent}%`, backgroundColor: entry.color }}
                            />
                          </div>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </>
          )}
        </div>

        <div className="chart-card">
          <h3>Income vs Expense</h3>
         <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData}>
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5b6b8c" }} axisLine={{ stroke: "#e4e9f2" }} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#5b6b8c" }} axisLine={{ stroke: "#e4e9f2" }} tickLine={false} />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                contentStyle={{
                  background: "#ffffff",
                  border: "1px solid #e4e9f2",
                  borderRadius: 12,
                  color: "#1e2a44",
                }}
                itemStyle={{ color: "#1e2a44" }}
                cursor={{ fill: "#f3f6fc" }}
              />
              <Legend wrapperStyle={{ color: "#5b6b8c", fontSize: 13 }} />
              <Bar dataKey="income" fill="#14b8a6" name="Income" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expense" fill="#2f6fed" name="Expense" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}