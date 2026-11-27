import React, { useId } from 'react';
import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  icon?: LucideIcon;
  error?: string;
  className?: string;
  min?: number;
  max?: number;
  required?: boolean;
  id?: string;
  'aria-label'?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  icon: Icon,
  error,
  className,
  min,
  max,
  required,
  id,
  'aria-label': ariaLabel,
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className={clsx('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
        )}
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          min={min}
          max={max}
          required={required}
          aria-label={!label ? ariaLabel || placeholder : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={clsx(
            'w-full rounded-xl bg-white dark:bg-white/5 border px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70',
            Icon && 'pl-10',
            error
              ? 'border-red-500/60 focus:border-red-500'
              : 'border-slate-300 dark:border-white/10 focus:border-emerald-500/60'
          )}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
