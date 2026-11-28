import React from 'react';
import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  label,
  className,
}) => {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={clsx('flex flex-col items-center justify-center gap-3 py-8', className)}
    >
      <Loader2 aria-hidden="true" className={clsx('animate-spin text-emerald-600 dark:text-emerald-400', sizeMap[size])} />
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {label || <span className="sr-only">Loading...</span>}
      </p>
    </div>
  );
};

export default LoadingSpinner;
