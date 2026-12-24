import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  loading?: boolean;
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'default', size = 'default', loading = false, isLoading, disabled, children, ...props }, ref) => {
    const isSpinnerActive = loading || isLoading || false;
    const variantStyles = {
      default:
        'ui-button-primary luxury-btn-sheen text-white active:scale-[0.99]',
      destructive:
        'bg-rose-700 border border-rose-500/40 text-white shadow-lg shadow-rose-950/30 hover:bg-rose-600 active:scale-[0.99]',
      outline:
        'border border-slate-300 bg-transparent text-slate-900 hover:border-amber-600/60 hover:text-amber-800 active:scale-[0.99] dark:border-amber-300/25 dark:text-slate-100 dark:hover:border-amber-300/60 dark:hover:text-amber-200',
      secondary:
        'ui-button-soft hover:border-amber-600/45 active:scale-[0.99] dark:hover:border-amber-300/40',
      ghost:
        'text-slate-700 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white',
      link:
        'text-amber-700 underline-offset-4 hover:underline dark:text-amber-300 p-0 h-auto',
    };

    const sizeStyles = {
      default: 'h-10 px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em]',
      sm: 'h-8 px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em]',
      lg: 'h-12 px-7 text-xs font-semibold uppercase tracking-[0.18em]',
      icon: 'h-9 w-9 p-0',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isSpinnerActive}
        className={`ui-button inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:pointer-events-none disabled:opacity-50 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {isSpinnerActive && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
