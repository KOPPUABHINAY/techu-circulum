// src/components/common/Card.jsx
import React from 'react';
import clsx from 'clsx';

const Card = ({ variant = 'default', padding = 'md', children, className = '', onClick, style }) => {
  return (
    <div
      className={clsx(
        'card',
        `card-${padding}`,
        variant === 'hover' && 'card-hover',
        className
      )}
      onClick={onClick}
      style={style}
    >
      {children}
    </div>
  );
};

export default Card;
