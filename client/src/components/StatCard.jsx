import useCountUp from "../hooks/useCountUp";

export default function StatCard({ label, rawValue, formatter, icon, variant }) {
  const animatedValue = useCountUp(rawValue);

  return (
    <div className={`stat-card stat-card--${variant}`}>
      <div className="stat-card-icon">{icon}</div>
      <div>
        <p className="stat-card-label">{label}</p>
        <h2 className="stat-card-value">{formatter(animatedValue)}</h2>
      </div>
    </div>
  );
}