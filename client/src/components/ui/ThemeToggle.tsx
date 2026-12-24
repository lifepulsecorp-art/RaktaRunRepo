import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`relative inline-flex h-9 w-9 items-center justify-center rounded-sm border border-slate-300/80 bg-white/70 text-slate-800 backdrop-blur-md transition-all hover:border-amber-600/60 hover:text-amber-700 active:scale-95 dark:border-amber-300/20 dark:bg-slate-900/70 dark:text-amber-300 dark:hover:border-amber-300/50 dark:hover:text-amber-200 ${className}`}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
    >
      <Sun
        className={`h-4 w-4 transition-transform duration-300 ${
          isDark ? 'rotate-90 scale-0 opacity-0 absolute' : 'rotate-0 scale-100 opacity-100 text-amber-700'
        }`}
      />
      <Moon
        className={`h-4 w-4 transition-transform duration-300 ${
          isDark ? 'rotate-0 scale-100 opacity-100 text-amber-300' : '-rotate-90 scale-0 opacity-0 absolute'
        }`}
      />
    </button>
  );
};
