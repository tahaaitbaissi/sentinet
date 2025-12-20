import React from 'react';
import clsx from 'clsx';

interface ToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  enabled,
  onChange,
  label,
  disabled = false,
  className = '',
}) => {
  return (
    <label className={clsx('inline-flex items-center cursor-pointer', className)}>
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only"
          checked={enabled}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <div
          className={clsx(
            'w-11 h-6 rounded-full transition-colors duration-200',
            enabled ? 'bg-primary' : 'bg-gray-300',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        />
        <div
          className={clsx(
            'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200',
            enabled ? 'transform translate-x-5' : 'transform translate-x-0'
          )}
        />
      </div>
      {label && (
        <span className={clsx('ml-3 text-sm font-medium text-text-primary', disabled && 'opacity-50')}>
          {label}
        </span>
      )}
    </label>
  );
};

