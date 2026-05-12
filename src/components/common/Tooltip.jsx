// src/components/common/Tooltip.jsx
import React from 'react';

const Tooltip = ({ content, children }) => (
  <div className="tooltip-wrapper">
    {children}
    <div className="tooltip-content">{content}</div>
  </div>
);

export default Tooltip;
