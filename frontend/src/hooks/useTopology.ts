import { useState, useEffect, useCallback } from "react";
import { apiService } from "../services/api";
import wsService from "../services/websocket";
import type { Topology } from "../types";

// Normalize topology to always include nodes/edges for UI components
function normalizeTopology(data: Topology | null): Topology | null {
  if (!data) return null;

  // If nodes/edges already exist, return as-is
  const hasFrontendFormat = Array.isArray(data.nodes) || Array.isArray(data.edges);
  if (hasFrontendFormat) {
    return {
      ...data,
      nodes: data.nodes || [],
      edges: data.edges || [],
    };
  }

  // Backend format: switches/hosts/links
  const switches = data.switches || [];
  const hosts = data.hosts || [];
  const links = data.links || [];

  const nodes = [
    ...switches.map((sw) => ({
      id: sw.id,
      label: sw.id,
      type: "switch" as const,
      status: "safe" as const,
      dpid: sw.dpid,
      role: sw.role,
    })),
    ...hosts.map((host) => ({
      id: host.id,
      label: host.id,
      type: "host" as const,
      status: "safe" as const,
      ip: host.ip,
      mac: host.mac,
      switch: host.switch,
    })),
  ];

  const edges = links.map((link, idx) => ({
    id: `e${idx}`,
    source: link.from,
    target: link.to,
    label: link.delay_ms ? `${link.delay_ms}ms` : "",
    bw_mbps: link.bw_mbps,
    latency_ms: link.delay_ms,
  }));

  return {
    ...data,
    nodes,
    edges,
  };
}

export function useTopology() {
  const [topology, setTopology] = useState<Topology | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Fetch initial topology from HTTP endpoint
  const fetchTopology = useCallback(async () => {
    try {
      console.log("📊 [useTopology] Fetching initial topology via HTTP...");
      const data = await apiService.getTopology();
      console.log("✅ [useTopology] Initial topology received:", data);
      setTopology(normalizeTopology(data));
      setError(null);
    } catch (err) {
      console.error("❌ [useTopology] Failed to fetch topology:", err);
      setError(
        err instanceof Error ? err : new Error("Failed to fetch topology"),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetch initial topology on mount
    fetchTopology();

    // Subscribe to WebSocket topology updates
    console.log("🔌 [useTopology] Subscribing to topology_update messages...");
    const unsubscribe = wsService.on("topology_update", (data) => {
      console.log("📨 [useTopology] Received topology_update via WebSocket");
      console.log("Raw WebSocket data:", data);

      // Handle both message formats:
      // 1. { type: 'topology_update', data: { type: 'topology', switches: [...], ... } }
      // 2. { type: 'topology', switches: [...], ... }
      const topologyData = data.data || data;

      console.log("Extracted topology data:", topologyData);
      console.log("Topology structure:", {
        type: topologyData.type,
        switches: topologyData.switches?.length || 0,
        hosts: topologyData.hosts?.length || 0,
        links: topologyData.links?.length || 0,
        nodes: topologyData.nodes?.length || 0,
        edges: topologyData.edges?.length || 0,
      });

      if (!topologyData) {
        console.error(
          "❌ [useTopology] Invalid topology data (null/undefined)",
        );
        return;
      }

      setTopology(normalizeTopology(topologyData));
      setError(null);
      setLoading(false);
    });

    // Cleanup: unsubscribe on unmount
    return () => {
      console.log("🔌 [useTopology] Unsubscribing from topology_update");
      unsubscribe();
    };
  }, [fetchTopology]);

  return { topology, loading, error, refetch: fetchTopology };
}
