import { useState, useEffect } from "react";
import wsService from "../services/websocket";

// Stats data structure from backend
export interface FlowStats {
  src_mac: string;
  dst_mac: string;
  packet_count?: number;
  byte_count?: number;
  pps: number; // packets per second
  bps: number; // bits per second
  avg_pkt_size?: number;
}

export interface SwitchStats {
  flows: FlowStats[];
}

export interface StatsUpdate {
  timestamp: number;
  data: Record<string, SwitchStats>; // key = switch_id (e.g., "s1", "s2")
}

export function useStats() {
  const [stats, setStats] = useState<StatsUpdate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  useEffect(() => {
    console.log("🔌 [useStats] Subscribing to stats_update messages...");

    // Subscribe to WebSocket stats updates
    const unsubscribe = wsService.on("stats_update", (message) => {
      console.log("📨 [useStats] Received stats_update via WebSocket");

      try {
        // Message format: { type: 'stats_update', timestamp: ..., data: { s1: { flows: [...] }, ... } }
        const statsData: StatsUpdate = {
          timestamp: message.timestamp || Date.now() / 1000,
          data: message.data || {},
        };

        console.log(
          `✅ [useStats] Stats update processed: ${Object.keys(statsData.data).length} switches`,
        );

        setStats(statsData);
        setLastUpdate(Date.now());
        setError(null);
        setLoading(false);
      } catch (err) {
        console.error("❌ [useStats] Error processing stats update:", err);
        setError(
          err instanceof Error ? err : new Error("Failed to process stats"),
        );
      }
    });

    // Cleanup: unsubscribe on unmount
    return () => {
      console.log("🔌 [useStats] Unsubscribing from stats_update");
      unsubscribe();
    };
  }, []);

  // Helper function to get stats for a specific switch
  const getSwitchStats = (switchId: string): SwitchStats | null => {
    if (!stats || !stats.data) return null;
    return stats.data[switchId] || null;
  };

  // Helper function to get total packets per second across all switches
  const getTotalPPS = (): number => {
    if (!stats || !stats.data) return 0;
    return Object.values(stats.data).reduce((total, switchStats) => {
      return (
        total +
        switchStats.flows.reduce((sum, flow) => sum + (flow.pps || 0), 0)
      );
    }, 0);
  };

  // Helper function to get total bits per second across all switches
  const getTotalBPS = (): number => {
    if (!stats || !stats.data) return 0;
    return Object.values(stats.data).reduce((total, switchStats) => {
      return (
        total +
        switchStats.flows.reduce((sum, flow) => sum + (flow.bps || 0), 0)
      );
    }, 0);
  };

  // Helper function to get flow count across all switches
  const getTotalFlows = (): number => {
    if (!stats || !stats.data) return 0;
    return Object.values(stats.data).reduce(
      (total, switchStats) => total + switchStats.flows.length,
      0,
    );
  };

  return {
    stats,
    loading,
    error,
    lastUpdate,
    getSwitchStats,
    getTotalPPS,
    getTotalBPS,
    getTotalFlows,
  };
}
