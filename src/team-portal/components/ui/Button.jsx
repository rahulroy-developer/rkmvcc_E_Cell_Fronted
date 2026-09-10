import React from 'react';

/**
 * shadcn/ui-aligned Button component (new-york style)
 * Variants: default, secondary, outline, ghost, destructive, link, glass
 * Sizes: sm, md (default), lg, icon
 */
export const Button = React.forwardRef(
  (
    {
      className = '/',
      variant = 'default',
      size = 'md',
      type = 'button',
      disabled = false,
      children,
      ...props
    },
    ref
  ) => {
    const base =
      'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap rounded-lg text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] select-none cursor-pointer shrink-0';

    const variants = {
      default:
        'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90',
      secondary:
        'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 border border-border',
      outline:
        'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
      ghost:
        'hover:bg-accent hover:text-accent-foreground',
      destructive:
        'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
      link:
        'text-primary underline-offset-4 hover:underline',
      glass:
        'bg-white/[0.06] hover:bg-white/[0.12] text-foreground border border-border backdrop-blur-xl shadow-lg shadow-black/20',
    };

    const sizes = {
      sm:   'h-8 px-3 text-xs rounded-md gap-1.5',
      md:   'h-9 px-4 text-sm rounded-lg gap-2',
      lg:   'h-10 px-6 text-sm rounded-lg gap-2',
      icon: 'h-9 w-9 p-0 rounded-lg justify-center items-center',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={`${base} ${variants[variant] ?? variants.default} ${sizes[size] ?? sizes.md} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
