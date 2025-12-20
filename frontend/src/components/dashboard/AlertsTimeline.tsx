import React, { useEffect, useRef } from 'react';
import { SeverityBadge } from '../common/StatusBadge';
import { formatTimestamp } from '../../utils/formatters';
import { AlertTriangle, Shield, Route, Info } from 'lucide-react';
import { useAlerts } from '../../hooks/useAlerts';
import clsx from 'clsx';

export const AlertsTimeline: React.FC = () => {
  // Use real-time alerts from the useAlerts hook (WebSocket + HTTP)
  const { alerts, loading, error } = useAlerts(20);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = React.useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = 0; // Scroll to top since newest alerts are first
    }
  }, [alerts, autoScroll]);

  const getIcon = (type: string) => {
    const typeLower = type?.toLowerCase() || '';
    if (typeLower.includes('attack') || typeLower.includes('flood') || typeLower.includes('ddos')) {
      return <AlertTriangle className="w-4 h-4" />;
    }
    if (typeLower.includes('block')) {
      return <Shield className="w-4 h-4" />;
    }
    if (typeLower.includes('route') || typeLower.includes('reroute')) {
      return <Route className="w-4 h-4" />;
    }
    return <Info className="w-4 h-4" />;
  };

  if (loading && alerts.length === 0) {
    return (
      <div className="text-center py-8 text-text-muted">
        Loading alerts...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-500">
        Failed to load alerts: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-text-secondary">Live Event Stream</h3>
        <button
          onClick={() => setAutoScroll(!autoScroll)}
          className="text-xs text-text-muted hover:text-text-primary"
        >
          {autoScroll ? '⏸ Pause' : '▶ Resume'} Auto-scroll
        </button>
      </div>
      <div
        ref={scrollRef}
        className="space-y-2 max-h-64 overflow-y-auto"
        style={{ scrollBehavior: 'smooth' }}
      >
        {alerts.length === 0 ? (
          <div className="text-center py-8 text-text-muted">No alerts yet</div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={clsx(
                'flex items-start space-x-3 p-3 rounded-lg border transition-colors',
                alert.severity === 'critical'
                  ? 'bg-red-50 border-red-200'
                  : alert.severity === 'warning'
                    ? 'bg-orange-50 border-orange-200'
                    : 'bg-blue-50 border-blue-200'
              )}
            >
              <div className="flex-shrink-0 mt-0.5">
                {getIcon(alert.attack_type || alert.type || '')}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-xs font-mono text-text-muted">
                    {formatTimestamp(alert.timestamp)}
                  </span>
                  <SeverityBadge severity={alert.severity} />
                  {alert.attack_type && (
                    <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium">
                      {alert.attack_type}
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-text-primary">{alert.message}</p>
                {alert.details && (
                  <p className="text-xs text-text-muted mt-1">{alert.details}</p>
                )}
                {(alert.source_ip || alert.destination_ip) && (
                  <p className="text-xs font-mono text-text-muted mt-1">
                    {alert.source_ip} → {alert.destination_ip}
                  </p>
                )}
                {alert.action && (
                  <span className="inline-block text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded mt-1 font-medium">
                    ✓ {alert.action}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
