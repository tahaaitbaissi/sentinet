import React, { useState, useEffect, useCallback } from "react";
import { MetricsCard } from "./MetricsCard";
import { TopologyViewer } from "./TopologyViewer";
import { AlertsTimeline } from "./AlertsTimeline";
import { AttackOverlay } from "./AttackOverlay";
import { Shield, CheckCircle, Network } from "lucide-react";
import { useMetrics } from "../../hooks/useMetrics";
import { LoadingSpinner } from "../common/LoadingSpinner";
import wsService from "../../services/websocket";
import type { Alert } from "../../types";

export const DashboardOverview: React.FC = () => {
  const { metrics, loading, error } = useMetrics();
  const [activeAttack, setActiveAttack] = useState<Alert | null>(null);

  // Subscribe to security alerts for overlay
  useEffect(() => {
    console.log("🔌 [Dashboard] Subscribing to security_alert for overlay...");

    const unsubscribe = wsService.on("security_alert", (message) => {
      console.log("🚨 [Dashboard] Attack alert received for overlay!");

      const alertData = message.data || message;

      // Create alert object for overlay
      const alert: Alert = {
        id: alertData.id?.toString() || Date.now().toString(),
        timestamp: alertData.timestamp
          ? new Date(alertData.timestamp * 1000).toISOString()
          : new Date().toISOString(),
        severity: (alertData.severity?.toLowerCase() || "critical") as "critical" | "warning" | "info",
        type: alertData.attack_type || "security_alert",
        source: alertData.attacker_ip || "unknown",
        source_ip: alertData.attacker_ip,
        destination: alertData.target_ip,
        destination_ip: alertData.target_ip,
        action: alertData.action_taken || "BLOCK",
        attack_type: alertData.attack_type || "DDoS Attack",
        message: `${alertData.attack_type || "Attack"}: ${alertData.attacker_ip} → ${alertData.target_ip}`,
      };

      setActiveAttack(alert);
    });

    return () => {
      console.log("🔌 [Dashboard] Unsubscribing from security_alert overlay");
      unsubscribe();
    };
  }, []);

  const handleDismissAttack = useCallback(() => {
    setActiveAttack(null);
  }, []);

  return (
    <>
      {/* Attack Overlay */}
      <AttackOverlay alert={activeAttack} onDismiss={handleDismissAttack} />

      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Dashboard Overview</h1>

        {/* METRICS ROW */}
        {loading && !metrics ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
            <span className="ml-4 text-text-secondary">Loading metrics...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="text-red-700 font-semibold mb-1">
              Failed to load metrics
            </div>
            <div className="text-red-600 text-sm">{error.message}</div>
          </div>
        ) : metrics ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <MetricsCard
              title="Threats Blocked"
              value={metrics.threats_blocked}
              subtitle={`↑ +${metrics.threats_blocked_1h} in last hour`}
              icon={<Shield className="w-5 h-5" />}
              variant="critical"
              trend={{
                value: metrics.threats_blocked_1h,
                label: "(1h)",
              }}
            />

            <MetricsCard
              title="AI Efficacy"
              value={`${metrics.efficacy_percent}%`}
              subtitle={`${Math.floor((metrics.threats_blocked * metrics.efficacy_percent) / 100)}/${metrics.threats_blocked} stopped`}
              icon={<CheckCircle className="w-5 h-5" />}
              variant="success"
            />

            <MetricsCard
              title="Active Nodes"
              value={`${metrics.active_nodes}/${metrics.total_nodes}`}
              subtitle={`${metrics.total_nodes - metrics.active_nodes} under attack`}
              icon={<Network className="w-5 h-5" />}
              variant="default"
            />
          </div>
        ) : null}

        {/* TOPOLOGY VIEWER */}
        <div className="bg-white rounded-xl border-2 border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Network Topology</h2>
          <TopologyViewer />
        </div>

        {/* ALERTS TIMELINE */}
        <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
          <h2 className="text-xl font-bold mb-4">Recent Alerts</h2>
          <AlertsTimeline />
        </div>
      </div>
    </>
  );
};
