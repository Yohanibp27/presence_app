const BarChart = ({ title, data, color, showPercentage = true }) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
      <div className="bar-chart">
        {data.map((item, index) => (
          <div key={index} className="bar-wrapper">
            {showPercentage && (
              <div className="bar-value">
                {item.value}
                {typeof item.value === "number" ? "%" : ""}
              </div>
            )}

            <div
              className="bar"
              style={{
                height: `${(item.value / maxValue) * 90}%`,
                backgroundColor: color,
                transition: "height 0.6s ease, background-color 0.3s ease",
                borderRadius: "6px 6px 0 0",
              }}
              title={`${item.label}: ${item.value}`}
            ></div>

            <div className="bar-label">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BarChart;
