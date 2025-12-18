import React from "react";

const QuickActionButton = ({ action }) => (
  <div
    className="quick-action-button"
    style={{ backgroundColor: action.subColor }}
  >
    <div
      className="action-icon-wrapper"
      style={{ backgroundColor: action.color }}
    >
      <action.icon className="action-icon" />
    </div>
    <div className="action-label">{action.label}</div>
  </div>
);

export default QuickActionButton;
