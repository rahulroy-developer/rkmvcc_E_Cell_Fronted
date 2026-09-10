import React from 'react';

/**
 * shadcn/ui-aligned Input component (new-york style)
 * Uses semantic CSS variable tokens: bg-background, border-input, text-foreground
 */
export const Input = React.forwardRef(
  ({ className = '/', type = 'text', ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={`flex h-10 sm:h-9 w-full rounded-xl border border-input bg-transparent px-3 py-1 text-base sm:text-sm text-foreground shadow-sm placeholder:text-muted-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
