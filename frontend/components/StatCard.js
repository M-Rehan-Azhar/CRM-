export default function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="stat-card content-card">
      <div className="brand-row">
        {Icon && <Icon size={19} color="#22d3ee" />}
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
    </div>
  );
}
