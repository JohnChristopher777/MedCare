import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  hoverable?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glass = false, hoverable = false, children, ...props }, ref) => {
    
    return (
      <div
        ref={ref}
        className={cn(
          'min-w-0 rounded-2xl p-5 sm:p-6',
          glass ? 'glass' : 'border border-white/80 bg-white/88 shadow-[0_18px_52px_-36px_rgba(136,19,55,0.45)] backdrop-blur-xl',
          hoverable ? 'transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_24px_56px_-30px_rgba(136,19,55,0.38)]' : '',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
