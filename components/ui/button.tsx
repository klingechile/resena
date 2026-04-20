import * as React from 'react';
import { cn } from '@/lib/utils';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'outline' | 'destructive' | 'secondary';
};

export function Button({ className, variant = 'default', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition disabled:opacity-50',
        variant === 'default' && 'bg-brand-500 text-white hover:bg-brand-700',
        variant === 'outline' && 'border border-slate-300 bg-white hover:bg-slate-100',
        variant === 'secondary' && 'bg-slate-200 text-slate-900 hover:bg-slate-300',
        variant === 'destructive' && 'bg-red-500 text-white hover:bg-red-600',
        className
      )}
      {...props}
    />
  );
}
