import React from 'react';
import { X } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import {
  formatLatency,
  formatBitsPerSecond,
  formatPacketsPerSecond,
  formatPercentage,
  formatNumber,
} from '../../utils/formatters';
import type { TopologyEdge } from '../../types';

interface EdgeDetailsPanelProps {
  edge: TopologyEdge;
  onClose: () => void;
}

export const EdgeDetailsPanel: React.FC<EdgeDetailsPanelProps> = ({ edge, onClose }) => {
  return (
    <div className="bg-bg-surface rounded-lg shadow-lg border border-border-default p-6 max-h-[80vh] overflow-y-auto">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-text-primary flex items-center space-x-2">
            <span>🔗</span>
            <span>Link: {edge.source} ↔ {edge.target}</span>
          </h3>
          <p className="text-sm text-text-muted mt-1">ID: {edge.id}</p>
        </div>
        <button
          onClick={onClose}
          className="text-text-muted hover:text-text-primary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        {/* Status */}
        <div>
          <h4 className="text-sm font-semibold text-text-secondary mb-2">Status</h4>
          <StatusBadge
            status={edge.status === 'active' ? 'safe' : edge.status === 'blocked' ? 'attack' : 'inactive'}
            label={edge.status?.toUpperCase() || 'UNKNOWN'}
          />
          {edge.congestion && (
            <div className="mt-2">
              <span className="text-sm text-text-muted">Congestion: </span>
              <StatusBadge
                status={edge.congestion === 'high' ? 'warning' : edge.congestion === 'medium' ? 'warning' : 'safe'}
                label={edge.congestion.toUpperCase()}
              />
            </div>
          )}
        </div>

        {/* Port Information */}
        {(edge.source_port !== undefined || edge.target_port !== undefined) && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Ports</h4>
            <div className="space-y-1 text-sm">
              {edge.source_port !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Source Port:</span>
                  <span className="font-mono text-text-primary">Port {edge.source_port}</span>
                </div>
              )}
              {edge.target_port !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Target Port:</span>
                  <span className="font-mono text-text-primary">Port {edge.target_port}</span>
                </div>
              )}
              {edge.source_port !== undefined && edge.target_port !== undefined && (
                <div className="text-xs text-text-muted mt-1">
                  Port {edge.source_port} ↔ Port {edge.target_port}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Link Metrics */}
        {edge.latency_ms !== undefined && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Latency</h4>
            <p className="text-sm font-mono text-text-primary">
              {formatLatency(edge.latency_ms)}
            </p>
          </div>
        )}

        {/* Bandwidth */}
        {edge.bandwidth_gbps !== undefined && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Bandwidth</h4>
            <p className="text-sm font-mono text-text-primary">
              {edge.bandwidth_gbps} Gbps
            </p>
          </div>
        )}

        {/* Utilization */}
        {edge.utilization_percent !== undefined && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Utilization</h4>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Usage:</span>
                <span className="font-mono text-text-primary">
                  {formatPercentage(edge.utilization_percent)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    edge.utilization_percent > 80
                      ? 'bg-critical'
                      : edge.utilization_percent > 50
                      ? 'bg-warning'
                      : 'bg-success'
                  }`}
                  style={{ width: `${Math.min(100, edge.utilization_percent)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Traffic Statistics */}
        {(edge.packets_per_sec !== undefined || edge.bytes_per_sec !== undefined) && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Traffic Statistics</h4>
            <div className="space-y-1 text-sm">
              {edge.packets_per_sec !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Packets/sec:</span>
                  <span className="font-mono text-text-primary">
                    {formatPacketsPerSecond(edge.packets_per_sec)}
                  </span>
                </div>
              )}
              {edge.bytes_per_sec !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Bytes/sec:</span>
                  <span className="font-mono text-text-primary">
                    {formatBitsPerSecond(edge.bytes_per_sec * 8)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Errors */}
        {edge.errors !== undefined && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Errors</h4>
            <p className={`text-sm font-mono ${edge.errors > 0 ? 'text-critical' : 'text-success'}`}>
              {formatNumber(edge.errors)} errors
            </p>
          </div>
        )}

        {/* Label */}
        {edge.label && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Link Info</h4>
            <p className="text-sm text-text-primary">{edge.label}</p>
          </div>
        )}
      </div>
    </div>
  );
};

