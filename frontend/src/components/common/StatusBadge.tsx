import React from 'react';
import clsx from 'clsx';
import { getStatusColor, getSeverityColor } from '../../utils/colors';

interface StatusBadgeProps {
  status: 'safe' | 'attack' | 'warning' | 'critical' | 'info' | 'inactive';
  label?: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label, className = '' }) => {
  const color = getStatusColor(status);
  const displayLabel = label || status.toUpperCase();

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        className
      )}
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      }}
    >
      {displayLabel}
    </span>
  );
};

interface SeverityBadgeProps {
  severity: 'critical' | 'warning' | 'info';
  className?: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, className = '' }) => {
  const color = getSeverityColor(severity);

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        className
      )}
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      }}
    >
      {severity.toUpperCase()}
    </span>
  );
};

