// A number card shown at the top of the dashboard. The tone decides the icon color.
export default function StatCard({ icon: Icon, label, value, note, tone = 'primary', delay = 0 }) {
  return (
    <article className={`stat-card stat-card-${tone}`} style={{ animationDelay: `${delay}ms` }}>
      <div className="stat-card-icon">
        <Icon size={22} />
      </div>
      <div className="stat-card-text">
        <p className="stat-card-label">{label}</p>
        <h3 className="stat-card-value">{value}</h3>
        {note && <span className="stat-card-note">{note}</span>}
      </div>
    </article>
  );
}
