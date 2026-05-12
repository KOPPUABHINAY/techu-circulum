// src/components/common/Badge.jsx
import React from 'react';
import clsx from 'clsx';

const Badge = ({ variant = 'primary', size = 'md', children, className = '' }) => {
  return (
    <span className={clsx('badge', `badge-${variant}`, size === 'sm' && 'badge-sm', className)}>
      {children}
    </span>
  );
};

export default Badge;
