import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning';
}

export const Badge: React.FC<BadgeProps> = ({
  className = '',
  variant = 'default',
  children,
  ...props
}) => {
  const variantStyles = {
    default:
      'border border-rose-500/40 bg-rose-600 text-white shadow-sm',
    secondary:
      'border border-slate-300/80 bg-slate-100 text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-200',
    destructive:
      'border border-rose-500/35 bg-rose-500/10 text-rose-700 dark:border-rose-400/35 dark:bg-rose-500/12 dark:text-rose-300',
    outline:
      'border border-amber-600/30 text-slate-800 dark:border-amber-300/25 dark:text-amber-200',
    success:
      'border border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300',
    warning:
      'border border-amber-600/35 bg-amber-500/10 text-amber-800 dark:border-amber-300/30 dark:bg-amber-400/10 dark:text-amber-300',
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors focus:outline-none ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
