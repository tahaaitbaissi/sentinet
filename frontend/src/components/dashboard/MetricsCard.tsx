import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import clsx from 'clsx';

interface MetricsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    label: string;
  };
  icon?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'critical';
  className?: string;
}

export const MetricsCard: React.FC<MetricsCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  variant = 'default',
  className = '',
}) => {
  const variantStyles = {
    default: 'border-l-primary',
    success: 'border-l-success',
    warning: 'border-l-warning',
    critical: 'border-l-critical',
  };

  const trendColor = trend && trend.value >= 0 ? 'text-success' : 'text-critical';
  const TrendIcon = trend && trend.value >= 0 ? TrendingUp : TrendingDown;

  return (
    <div className={clsx('metric-card border-l-4', variantStyles[variant], className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            {icon && <div className="text-text-muted">{icon}</div>}
            <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
          </div>
          <div className="text-3xl font-bold text-text-primary mb-1">{value}</div>
          {subtitle && <p className="text-sm text-text-muted">{subtitle}</p>}
          {trend && (
            <div className={clsx('flex items-center space-x-1 mt-2 text-sm font-medium', trendColor)}>
              <TrendIcon className="w-4 h-4" />
              <span>
                {trend.value > 0 ? '+' : ''}{trend.value} {trend.label}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
