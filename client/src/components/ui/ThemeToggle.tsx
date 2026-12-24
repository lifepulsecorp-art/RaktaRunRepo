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
      className={`luxury-btn-glass relative inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-800 active:scale-95 dark:text-amber-300 ${className}`}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
    >
      <Sun
        className={`h-[18px] w-[18px] transition-transform duration-300 ${
          isDark ? 'rotate-90 scale-0 opacity-0 absolute' : 'rotate-0 scale-100 opacity-100 text-amber-700'
        }`}
      />
      <Moon
        className={`h-[18px] w-[18px] transition-transform duration-300 ${
          isDark ? 'rotate-0 scale-100 opacity-100 text-amber-300' : '-rotate-90 scale-0 opacity-0 absolute'
        }`}
      />
    </button>
  );
};
