import React from 'react';

/**
 * shadcn/ui-aligned Separator component
 * orientation: 'horizontal' (default) | 'vertical'
 */
export const Separator = React.forwardRef(
  ({ className = '/', orientation = 'horizontal', decorative = true, ...props }, ref) => (
    <div
      ref={ref}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
      className={`shrink-0 bg-border ${
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px'
      } ${className}`}
      {...props}
    />
  )
);
Separator.displayName = 'Separator';
