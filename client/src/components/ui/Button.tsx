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
        'ui-button-primary luxury-btn-sheen text-white active:scale-[0.98]',
      destructive:
        'rounded-full bg-rose-600/90 border border-rose-300/40 text-white shadow-lg shadow-rose-950/30 hover:bg-rose-500 active:scale-[0.98]',
      outline:
        'luxury-btn-glass text-slate-900 dark:text-slate-50 active:scale-[0.98]',
      secondary:
        'ui-button-soft active:scale-[0.98]',
      ghost:
        'rounded-full text-slate-700 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white',
      link:
        'text-amber-700 underline-offset-4 hover:underline dark:text-amber-300 p-0 h-auto',
    };

    const sizeStyles = {
      default: 'h-11 px-5 py-2 text-sm font-semibold',
      sm: 'h-9 px-4 text-xs font-semibold',
      lg: 'h-12 px-7 text-sm font-semibold',
      icon: 'h-10 w-10 p-0',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isSpinnerActive}
        className={`ui-button inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:pointer-events-none disabled:opacity-50 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {isSpinnerActive && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
