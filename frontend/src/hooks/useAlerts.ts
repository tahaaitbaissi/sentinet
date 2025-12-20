import { useState, useEffect, useCallback } from "react";
import { apiService } from "../services/api";
import wsService from "../services/websocket";
import type { Alert } from "../types";

export function useAlerts(limit: number = 50) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Fetch alert history from HTTP endpoint
  const fetchAlerts = useCallback(async () => {
    try {
      console.log(`📊 [useAlerts] Fetching alert history (limit: ${limit})...`);
      const data = await apiService.getAlertHistory(limit);
      console.log(
        `✅ [useAlerts] Alert history received: ${data.length} alerts`,
      );
      setAlerts(data);
      setError(null);
    } catch (err) {
      console.error("❌ [useAlerts] Failed to fetch alert history:", err);
      setError(
        err instanceof Error ? err : new Error("Failed to fetch alerts"),
      );
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    // Fetch initial alert history on mount
    fetchAlerts();

    // Subscribe to WebSocket security alerts
    console.log("🔌 [useAlerts] Subscribing to security_alert messages...");
    const unsubscribe = wsService.on("security_alert", (message) => {
      console.log("📨 [useAlerts] Received security_alert via WebSocket");
      console.log("Alert data:", message);

      // Extract alert data from message
      // Format: { type: 'security_alert', timestamp: ..., data: { id, attacker_ip, ... } }
      const alertData = message.data || message;

      // Create alert object matching our Alert type
      const newAlert: Alert = {
        id: alertData.id?.toString() || Date.now().toString(),
        timestamp: alertData.timestamp
          ? new Date(alertData.timestamp * 1000).toISOString()
          : new Date().toISOString(),
        severity: (alertData.severity?.toLowerCase() || "critical") as
          | "critical"
          | "warning"
          | "info",
        type: alertData.attack_type || "security_alert",
        source: alertData.attacker_ip || "unknown",
        source_ip: alertData.attacker_ip,
        source_mac: alertData.source_mac,
        destination: alertData.target_ip,
        destination_ip: alertData.target_ip,
        destination_port: alertData.destination_port,
        action: alertData.action_taken || "BLOCK",
        attack_type: alertData.attack_type || "DDoS Attack",
        packets_detected: alertData.packets_detected,
        duration_seconds: alertData.duration_seconds,
        ai_model: alertData.ai_model || "Sentinel",
        confidence: alertData.confidence,
        message:
          alertData.message ||
          `${alertData.attack_type || "Attack"}: ${alertData.attacker_ip} → ${alertData.target_ip} | ${alertData.action_taken || "BLOCKED"}`,
        details: alertData.details,
      };

      // Add new alert to the top of the list
      setAlerts((prevAlerts) => {
        const updatedAlerts = [newAlert, ...prevAlerts];
        // Keep only the most recent 'limit' alerts
        return updatedAlerts.slice(0, limit);
      });

      console.log("✅ [useAlerts] New alert added to list");
    });

    // Cleanup: unsubscribe on unmount
    return () => {
      console.log("🔌 [useAlerts] Unsubscribing from security_alert");
      unsubscribe();
    };
  }, [fetchAlerts, limit]);

  return { alerts, loading, error, refetch: fetchAlerts };
}
