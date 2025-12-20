import React, { useState } from 'react';
import { TopologyViewer } from '../dashboard/TopologyViewer';
import { Button } from '../common/Button';
import { Search, Download, Filter } from 'lucide-react';
import { useTopology } from '../../hooks/useTopology';
import toast from 'react-hot-toast';

export const TopologyPage: React.FC = () => {
  const { topology } = useTopology();
  const [searchQuery, setSearchQuery] = useState('');
  const [nodeTypeFilter, setNodeTypeFilter] = useState<'all' | 'switch' | 'host' | 'controller'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'safe' | 'attack' | 'warning'>('all');

  const totalNodes = (topology?.nodes?.length ?? 0) || ((topology?.switches?.length ?? 0) + (topology?.hosts?.length ?? 0));
  const totalEdges = (topology?.edges?.length ?? 0) || (topology?.links?.length ?? 0);

  const handleExportPNG = () => {
    try {
      // Export topology data as JSON
      // For PNG export, use browser screenshot: F12 → More tools → Screenshot
      const topologyData = {
        nodes: topology?.nodes || [],
        edges: topology?.edges || [],
        exported_at: new Date().toISOString(),
        total_nodes: totalNodes,
        total_edges: totalEdges
      };

      const json = JSON.stringify(topologyData, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sentinet-topology-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
      link.click();
      URL.revokeObjectURL(url);

      toast.success('Topology exported as JSON. For PNG, use browser screenshot (F12 → More tools → Screenshot)', {
        duration: 4000
      });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export topology');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-2">Network Topology</h1>
        <p className="text-text-secondary">Interactive network visualization and management</p>
      </div>

      {/* Filters and Controls */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-wrap gap-4 flex-1">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                placeholder="Search by IP, MAC, or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border-default rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Node Type Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-text-muted" />
              <select
                value={nodeTypeFilter}
                onChange={(e) => setNodeTypeFilter(e.target.value as any)}
                className="px-3 py-2 border border-border-default rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Nodes</option>
                <option value="switch">Switches</option>
                <option value="host">Hosts</option>
                <option value="controller">Controller</option>
              </select>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 border border-border-default rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Status</option>
              <option value="safe">Safe</option>
              <option value="attack">Under Attack</option>
              <option value="warning">Warning</option>
            </select>
          </div>

          <Button variant="secondary" onClick={handleExportPNG} icon={<Download className="w-4 h-4" />}>
            Export PNG
          </Button>
        </div>
      </div>

      {/* Topology Viewer - Larger */}
      <div className="card p-0">
        <div className="p-4 border-b border-border-default">
          <h2 className="text-lg font-semibold text-text-primary">Network Topology</h2>
          <p className="text-sm text-text-muted">
            {totalNodes} nodes, {totalEdges} links
          </p>
        </div>
        <div className="p-4">
          <div style={{ height: '70vh', minHeight: '600px' }}>
            <TopologyViewer />
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="card">
        <h3 className="text-sm font-semibold text-text-primary mb-3">Legend</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-success rounded" />
            <span className="text-text-secondary">Safe/Normal</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-critical rounded" />
            <span className="text-text-secondary">Under Attack</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-warning rounded" />
            <span className="text-text-secondary">Warning</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-primary rounded" />
            <span className="text-text-secondary">Active/Online</span>
          </div>
        </div>
      </div>
    </div>
  );
};

