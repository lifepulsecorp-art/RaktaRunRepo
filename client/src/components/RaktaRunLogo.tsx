import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface RaktaRunLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'nav' | 'hero';
  theme?: 'auto' | 'light';
  animate?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'h-12 w-20',
  md: 'h-18 w-30',
  lg: 'h-26 w-42',
  xl: 'h-34 w-54',
  nav: 'h-14 w-24 min-[420px]:h-16 min-[420px]:w-28',
  hero: 'h-72 w-[26rem] xl:h-[22rem] xl:w-[32rem]',
} as const;

export const RaktaRunLogo: React.FC<RaktaRunLogoProps> = ({
  size = 'md',
  theme = 'auto',
  animate = false,
  className = '',
}) => {
  const { firebaseUser, role } = useAuth();
  const dashboardPath = role === 'admin' ? '/admin' : role === 'hospital' ? '/hospital' : '/donor';
  const destination = firebaseUser && role ? dashboardPath : '/';
  const label = firebaseUser && role ? 'Go to your dashboard' : 'Go to RaktaRun home';

  return (
    <Link
      to={destination}
      aria-label={label}
      title={label}
      className={`inline-flex max-w-full select-none items-center ${className}`}
    >
      <img
        src="/raktarun-logo.png"
        alt=""
        aria-hidden="true"
        className={`${sizeMap[size]} max-w-full shrink-0 object-contain ${theme === 'auto' ? 'dark:hidden' : ''} ${animate ? 'animate-heart-pulse' : ''}`}
      />
      {theme === 'auto' && (
        <img
          src="/raktarun-logo-dark-crisp.png"
          alt=""
          aria-hidden="true"
          className={`${sizeMap[size]} hidden max-w-full shrink-0 object-contain drop-shadow-[0_0_14px_rgba(255,255,255,0.22)] dark:block ${animate ? 'animate-heart-pulse' : ''}`}
        />
      )}
    </Link>
  );
};
