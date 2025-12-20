import { useState, useEffect } from "react";
import { useTopology } from "./useTopology";
import { useAlerts } from "./useAlerts";
import { useStats } from "./useStats";
import type { Metrics } from "../types";

export function useMetrics() {
  const { topology } = useTopology();
  const { alerts } = useAlerts();
  const { stats } = useStats();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    try {
      console.log("📊 [useMetrics] Calculating metrics from real data...");

      // Calculate threats blocked from alerts
      const criticalAlerts = alerts.filter(
        (alert) => alert.severity === "critical" && alert.action === "BLOCK",
      );
      const threats_blocked = criticalAlerts.length;

      // Calculate threats blocked in last hour
      const oneHourAgo = Date.now() - 60 * 60 * 1000;
      const threats_blocked_1h = criticalAlerts.filter((alert) => {
        const alertTime = new Date(alert.timestamp).getTime();
        return alertTime >= oneHourAgo;
      }).length;

      // Calculate active nodes from topology (handle both formats)
      let total_nodes = 0;
      let active_nodes = 0;

      if (topology) {
        // Backend format: switches + hosts
        if (topology.switches || topology.hosts) {
          const switchCount = topology.switches?.length || 0;
          const hostCount = topology.hosts?.length || 0;
          total_nodes = switchCount + hostCount;
          active_nodes = total_nodes; // Default all active unless we have status info
        }
        // Frontend format: nodes
        else if (topology.nodes) {
          total_nodes = topology.nodes.length;
          active_nodes = topology.nodes.filter(
            (node) => node.status !== "attack",
          ).length;
        }
      }

      // Calculate efficacy (percentage of threats blocked)
      const totalThreats = alerts.filter(
        (alert) => alert.severity === "critical",
      ).length;
      const efficacy_percent =
        totalThreats > 0 ? (threats_blocked / totalThreats) * 100 : 100;

      // Uptime removed

      const calculatedMetrics: Metrics = {
        threats_blocked,
        threats_blocked_1h,
        efficacy_percent: Math.round(efficacy_percent * 10) / 10, // Round to 1 decimal
        active_nodes,
        total_nodes,
      };

      console.log("✅ [useMetrics] Metrics calculated:", calculatedMetrics);

      setMetrics(calculatedMetrics);
      setError(null);
      setLoading(false);
    } catch (err) {
      console.error("❌ [useMetrics] Error calculating metrics:", err);
      setError(
        err instanceof Error ? err : new Error("Failed to calculate metrics"),
      );
      setLoading(false);
    }
  }, [topology, alerts, stats]);

  return { metrics, loading, error, refetch: () => { } };
}
