import React from 'react';

/**
 * shadcn/ui-aligned Badge component (new-york style)
 * Variants: default, secondary, outline, destructive, success, warning, blue, purple
 */
export const Badge = ({ className = '/', variant = 'default', children, ...props }) => {
  const base =
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors duration-150 select-none';

  const variants = {
    default:     'border-transparent bg-primary text-primary-foreground shadow-sm',
    secondary:   'border-transparent bg-secondary text-secondary-foreground',
    outline:     'text-foreground border-border',
    destructive: 'border-transparent bg-destructive text-destructive-foreground shadow-sm',
    success:     'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    warning:     'bg-amber-500/10 text-amber-400 border-amber-500/25',
    blue:        'bg-blue-500/10 text-blue-400 border-blue-500/25',
    purple:      'bg-purple-500/10 text-purple-400 border-purple-500/25',
  };

  return (
    <div
      className={`${base} ${variants[variant] ?? variants.default} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
