const MetricCard = ({ title, value }) => {
  return (
    <div className="metric-card">
      <span className="metric-title">{title}</span>
      <h3 className="metric-value">{value}</h3>
    </div>
  );
};

export default MetricCard;
