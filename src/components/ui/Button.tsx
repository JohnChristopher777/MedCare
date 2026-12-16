import React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'default', isLoading, children, ...props }, ref) => {
    
    const variants = {
      primary: 'bg-primary text-white hover:bg-primary-hover shadow-[0_10px_24px_-12px_rgba(159,18,57,0.9)] hover:shadow-[0_14px_30px_-14px_rgba(159,18,57,0.85)]',
      secondary: 'bg-white/85 text-text-primary border border-border hover:border-primary/30 hover:bg-red-50/70 shadow-sm backdrop-blur-xl',
      outline: 'bg-transparent text-primary border border-primary/40 hover:border-primary hover:bg-primary/6',
      ghost: 'bg-transparent text-text-secondary hover:bg-primary/7 hover:text-primary',
      danger: 'bg-danger text-white hover:bg-danger/90 shadow-sm',
    };

    const sizes = {
      default: 'min-h-11 px-5 py-2.5',
      sm: 'min-h-10 px-4 py-2 text-sm',
      lg: 'min-h-13 px-7 py-3 text-base font-semibold sm:px-8 sm:text-lg',
      icon: 'h-11 w-11 shrink-0 p-0',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex max-w-full items-center justify-center gap-2 rounded-btn font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-50',
          variants[variant],
          sizes[size],
          className
        )}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
