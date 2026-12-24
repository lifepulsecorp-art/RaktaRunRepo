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
      'border border-rose-300/60 bg-rose-600/90 text-white shadow-sm backdrop-blur-md',
    secondary:
      'border border-white/60 bg-white/55 text-slate-800 backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-slate-100',
    destructive:
      'border border-rose-500/35 bg-rose-500/12 text-rose-700 backdrop-blur-md dark:border-rose-400/35 dark:bg-rose-500/18 dark:text-rose-200',
    outline:
      'border border-slate-300/80 bg-white/40 text-slate-800 backdrop-blur-md dark:border-white/20 dark:bg-white/[0.06] dark:text-amber-200',
    success:
      'border border-emerald-500/35 bg-emerald-500/12 text-emerald-700 backdrop-blur-md dark:border-emerald-400/35 dark:bg-emerald-500/18 dark:text-emerald-200',
    warning:
      'border border-amber-500/40 bg-amber-500/14 text-amber-800 backdrop-blur-md dark:border-amber-300/35 dark:bg-amber-400/16 dark:text-amber-200',
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.01em] transition-colors focus:outline-none ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
