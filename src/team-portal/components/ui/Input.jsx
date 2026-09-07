import React from 'react';

/**
 * shadcn/ui-aligned Input component (new-york style)
 * Uses semantic CSS variable tokens: bg-background, border-input, text-foreground
 */
export const Input = React.forwardRef(
  ({ className = '', type = 'text', ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={`flex h-9 w-full rounded-lg border border-input bg-background px-3 py-1 text-sm text-foreground shadow-sm shadow-black/20 placeholder:text-muted-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
