const MetricCard = ({ title, value, percentageChange, icon, color }) => {
  return (
    <div className="metric-card" style={{ borderLeft: `5px solid ${color}` }}>
      <div className="metric-header">
        <span className="metric-icon" style={{ color }}>
          {icon}
        </span>
        <h3>{title}</h3>
      </div>
      <div className="metric-body">
        <h2>{value}</h2>
        <p>{percentageChange}</p>
      </div>
    </div>
  );
};

export default MetricCard;
