const SummaryCard = ({ status, value, percentage, iconColor, icon }) => {
  return (
    <div className="summary-card">
      <span className="summary-icon" style={{ color: iconColor }}>
        {icon}
      </span>
      <h4>{status}</h4>
      <div className="summary-body">
        <h2>{value}</h2>
        <p>{percentage}</p>
      </div>
    </div>
  );
};

export default SummaryCard;
