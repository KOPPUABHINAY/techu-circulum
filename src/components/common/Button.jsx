// src/components/common/Button.jsx
import React from 'react';
import clsx from 'clsx';

const Button = React.forwardRef(({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight,
  children,
  onClick,
  type = 'button',
  className = '',
  ...props
}, ref) => {
  const cls = clsx(
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    { 'btn-loading': loading },
    className
  );

  return (
    <button
      ref={ref}
      type={type}
      className={cls}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="btn-spinner" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
      ) : null}
      {children}
      {iconRight && !loading && <iconRight size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
