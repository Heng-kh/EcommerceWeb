export default function StatCard({ label, value, hint, icon: Icon, tone = "blue" }) {
  return (
    <article className={`stat-card tone-${tone}`}>
      <div className="stat-card-top">
        <span>{label}</span>
        <div className="stat-icon"><Icon size={18} /></div>
      </div>
      <strong className="stat-card-value">{value}</strong>
      {hint && <p>{hint}</p>}
    </article>
  );
}
