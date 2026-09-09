import React from 'react';

/**
 * shadcn/ui-aligned Label component (new-york style)
 * Wraps <label> with consistent font-medium + text-sm + muted-when-disabled styles.
 */
export const Label = React.forwardRef(({ className = '/', ...props }, ref) => (
  <label
    ref={ref}
    className={`text-sm font-medium leading-none text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
    {...props}
  />
));
Label.displayName = 'Label';
