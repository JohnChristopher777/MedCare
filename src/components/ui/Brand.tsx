import { HeartPulse } from 'lucide-react';
import { cn } from '../../lib/utils';

interface BrandProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export const Brand = ({ compact = false, inverted = false, className }: BrandProps) => (
  <span className={cn('inline-flex min-w-0 items-center gap-2.5', className)}>
    <span className={cn(
      'grid h-9 w-9 shrink-0 place-items-center rounded-xl shadow-[0_10px_24px_-12px_rgba(159,18,57,0.9)]',
      inverted ? 'bg-white text-primary' : 'bg-primary text-white',
    )} aria-hidden="true">
      <HeartPulse className="h-5 w-5" strokeWidth={2.25} />
    </span>
    {!compact && (
      <span className={cn('truncate font-heading text-xl font-bold tracking-tight', inverted ? 'text-white' : 'text-text-primary')}>
        Med<span className={inverted ? 'text-red-100' : 'text-primary'}>+</span> Care
      </span>
    )}
    <span className="sr-only">Med Plus Care</span>
  </span>
);
