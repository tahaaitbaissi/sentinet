import React from 'react';
import { X, Shield, Route, Ban } from 'lucide-react';
import { Button } from '../common/Button';
import { StatusBadge } from '../common/StatusBadge';
import {

  formatBitsPerSecond,
  formatPacketsPerSecond,
  formatLatency,
  formatUptime,
  formatPercentage,
  formatTimestampFull,
  formatNumber,
} from '../../utils/formatters';
import type { TopologyNode } from '../../types';

interface NodeDetailsPanelProps {
  node: TopologyNode;
  onClose: () => void;
}

export const NodeDetailsPanel: React.FC<NodeDetailsPanelProps> = ({ node, onClose }) => {
  return (
    <div className="bg-bg-surface rounded-lg shadow-lg border border-border-default p-6 max-h-[80vh] overflow-y-auto">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-text-primary flex items-center space-x-2">
            <span>{node.type === 'host' ? '🖥️' : node.type === 'switch' ? '🔌' : '🎮'}</span>
            <span>{node.label}</span>
          </h3>
          <p className="text-sm text-text-muted mt-1">ID: {node.id}</p>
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
          <StatusBadge status={node.status} />
          {node.attack_type && (
            <div className="mt-2">
              <span className="text-sm text-critical font-medium">
                ⚠️ UNDER ATTACK - {node.attack_type}
              </span>
            </div>
          )}
          {node.threat_level && (
            <div className="mt-1 text-xs text-text-muted">
              Threat Level: <span className="font-medium">{node.threat_level.toUpperCase()}</span>
            </div>
          )}
        </div>

        {/* Network Information */}
        <div>
          <h4 className="text-sm font-semibold text-text-secondary mb-2">Network Information</h4>
          <div className="space-y-1 text-sm">
            {node.ip && (
              <div className="flex justify-between">
                <span className="text-text-muted">IP Address:</span>
                <span className="font-mono text-text-primary">{node.ip}</span>
              </div>
            )}
            {node.mac && (
              <div className="flex justify-between">
                <span className="text-text-muted">MAC Address:</span>
                <span className="font-mono text-text-primary">{node.mac}</span>
              </div>
            )}
            {node.port && (
              <div className="flex justify-between">
                <span className="text-text-muted">Port:</span>
                <span className="font-mono text-text-primary">{node.port}</span>
              </div>
            )}
            {node.openflow_version && (
              <div className="flex justify-between">
                <span className="text-text-muted">OpenFlow Version:</span>
                <span className="text-text-primary">{node.openflow_version}</span>
              </div>
            )}
          </div>
        </div>

        {/* Traffic Statistics */}
        {(node.packets_per_sec !== undefined || node.bytes_per_sec !== undefined) && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Traffic Statistics</h4>
            <div className="space-y-1 text-sm">
              {node.packets_per_sec !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Packets/sec:</span>
                  <span className="font-mono text-text-primary">
                    {formatPacketsPerSecond(node.packets_per_sec)}
                  </span>
                </div>
              )}
              {node.bytes_per_sec !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Bytes/sec:</span>
                  <span className="font-mono text-text-primary">
                    {formatBitsPerSecond(node.bytes_per_sec * 8)}
                  </span>
                </div>
              )}
              {node.total_packets !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Total Packets:</span>
                  <span className="font-mono text-text-primary">
                    {formatNumber(node.total_packets)}
                  </span>
                </div>
              )}
              {node.dropped_packets !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Dropped Packets:</span>
                  <span className="font-mono text-critical">
                    {formatNumber(node.dropped_packets)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Network Metrics */}
        {(node.latency_ms !== undefined || node.jitter_ms !== undefined || node.packet_loss_percent !== undefined) && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Network Metrics</h4>
            <div className="space-y-1 text-sm">
              {node.latency_ms !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Latency:</span>
                  <span className="font-mono text-text-primary">
                    {formatLatency(node.latency_ms)}
                  </span>
                </div>
              )}
              {node.jitter_ms !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Jitter:</span>
                  <span className="font-mono text-text-primary">
                    {formatLatency(node.jitter_ms)}
                  </span>
                </div>
              )}
              {node.packet_loss_percent !== undefined && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Packet Loss:</span>
                  <span className="font-mono text-text-primary">
                    {formatPercentage(node.packet_loss_percent)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Uptime */}
        {node.uptime_seconds !== undefined && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Uptime</h4>
            <p className="text-sm font-mono text-text-primary">
              {formatUptime(node.uptime_seconds)}
            </p>
          </div>
        )}

        {/* Connections */}
        {node.connected_to && node.connected_to.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Connected To</h4>
            <div className="space-y-1">
              {node.connected_to.map((conn, idx) => (
                <div key={idx} className="text-sm text-text-primary">
                  • {conn}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ports */}
        {node.ports && node.ports.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Ports</h4>
            <div className="space-y-1">
              {node.ports.map((port, idx) => (
                <div key={idx} className="text-sm">
                  <span className="text-text-muted">Port {port.port_id}:</span>{' '}
                  <span className="text-text-primary">{port.connected_to}</span>{' '}
                  <span className="text-xs text-text-muted">({port.status})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Controller-specific */}
        {node.type === 'controller' && node.ai_models && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">AI Models</h4>
            <div className="space-y-1 text-sm">
              {node.ai_models.sentinel && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Sentinel:</span>
                  <span className={node.ai_models.sentinel.enabled ? 'text-success' : 'text-text-muted'}>
                    {node.ai_models.sentinel.enabled ? '✅ Enabled' : '❌ Disabled'}
                  </span>
                </div>
              )}
              {node.ai_models.analyst && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Analyst:</span>
                  <span className={node.ai_models.analyst.enabled ? 'text-success' : 'text-text-muted'}>
                    {node.ai_models.analyst.enabled ? '✅ Enabled' : '❌ Disabled'}
                    {node.ai_models.analyst.accuracy && ` (${formatPercentage(node.ai_models.analyst.accuracy)} acc)`}
                  </span>
                </div>
              )}
              {node.ai_models.navigator && (
                <div className="flex justify-between">
                  <span className="text-text-muted">Navigator:</span>
                  <span className={node.ai_models.navigator.enabled ? 'text-success' : 'text-text-muted'}>
                    {node.ai_models.navigator.enabled ? '✅ Enabled' : '❌ Disabled'}
                    {node.ai_models.navigator.reroutes !== undefined && ` (${node.ai_models.navigator.reroutes} reroutes)`}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Attack Information */}
        {node.attack_started && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Attack Information</h4>
            <div className="text-sm text-text-muted">
              Started: {formatTimestampFull(node.attack_started)}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-2 pt-4 border-t border-border-default">
          {node.status === 'attack' && (
            <Button variant="danger" size="sm" icon={<Ban className="w-4 h-4" />}>
              Block
            </Button>
          )}
          <Button variant="secondary" size="sm" icon={<Route className="w-4 h-4" />}>
            Reroute
          </Button>
          <Button variant="ghost" size="sm" icon={<Shield className="w-4 h-4" />}>
            More Info
          </Button>
        </div>
      </div>
    </div>
  );
};

