import { Link } from "react-router-dom";

export default function StatCard({ label, value, hint, tone = "default", to }) {
  const body = (
    <>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </>
  );

  return to ? (
    <Link to={to} className={`card stat-card stat-${tone} stat-link`}>{body}</Link>
  ) : (
    <div className={`card stat-card stat-${tone}`}>{body}</div>
  );
}
