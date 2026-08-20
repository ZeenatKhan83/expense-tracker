import { getCategoryStyle } from "../utils/categoryStyles";
import { ACCOUNT_ICONS } from "../utils/accountIcons";
import CategoryIcon from "./CategoryIcon";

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
    year: "numeric",
  });

export default function TransactionItem({ transaction, onEdit, onDelete }) {
  const isIncome = transaction.type === "income";
  const isTransfer = transaction.type === "transfer";

  let amountClass = "amount-negative";
  let amountPrefix = "-";
  if (isIncome) {
    amountClass = "amount-positive";
    amountPrefix = "+";
  } else if (isTransfer) {
    amountClass = "amount-transfer";
    amountPrefix = "";
  }

  return (
    <tr className="transaction-row">
      <td>
        <div className="transaction-title">{transaction.title}</div>
        {transaction.notes && (
          <div className="transaction-notes">{transaction.notes}</div>
        )}
      </td>

      <td>
        {isTransfer ? (
          <span className="transfer-badge">
            🔄 {transaction.account?.name || "Account"} → {transaction.toAccount?.name || "Account"}
          </span>
        ) : (
          <div className="category-cell">
            <CategoryIcon category={transaction.category} size={30} />
            <span
              className="category-label"
              style={{ color: getCategoryStyle(transaction.category).color }}
            >
              {transaction.category}
            </span>
          </div>
        )}
      </td>

      <td>
        <span className="account-pill">
          {ACCOUNT_ICONS[transaction.account?.type] || "📦"} {transaction.account?.name || "-"}
        </span>
      </td>

      <td>{formatDate(transaction.date)}</td>

      <td className={amountClass}>
        {amountPrefix} {formatCurrency(transaction.amount)}
      </td>

      <td className="transaction-actions">
        <button className="btn-icon" title="Edit" onClick={() => onEdit(transaction)}>
          ✏️
        </button>
        <button className="btn-icon" title="Delete" onClick={() => onDelete(transaction._id)}>
          🗑️
        </button>
      </td>
    </tr>
  );
}