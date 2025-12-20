import React, { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Download, Search, Filter } from "lucide-react";
import toast from "react-hot-toast";
import { useAlerts } from "../../hooks/useAlerts";
import { LoadingSpinner } from "../common/LoadingSpinner";

export const AlertsPage: React.FC = () => {
  const { alerts, loading, error } = useAlerts(100); // Get last 100 alerts
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<
    "all" | "critical" | "warning" | "info"
  >("all");

  const filteredAlerts = alerts.filter((alert) => {
    if (severityFilter !== "all" && alert.severity !== severityFilter)
      return false;
    if (
      searchQuery &&
      !alert.message.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (alert.source_ip && !alert.source_ip.includes(searchQuery))
    )
      return false;
    return true;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "border-red-500 bg-red-50 text-red-800";
      case "warning":
        return "border-orange-500 bg-orange-50 text-orange-800";
      default:
        return "border-blue-500 bg-blue-50 text-blue-800";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return "🔴";
      case "warning":
        return "🟠";
      default:
        return "🔵";
    }
  };

  const exportCSV = () => {
    try {
      const headers = [
        "Timestamp",
        "Severity",
        "Type",
        "Source",
        "Source IP",
        "Message",
        "Action",
      ];
      const rows = filteredAlerts.map((alert) => [
        new Date(alert.timestamp).toISOString(),
        alert.severity,
        alert.type,
        alert.source,
        alert.source_ip,
        alert.message,
        alert.action,
      ]);

      const csv = [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell}"`).join(","))
        .join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `sentinet-alerts-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.csv`;
      link.click();
      URL.revokeObjectURL(url);

      toast.success(`Exported ${filteredAlerts.length} alerts to CSV`);
    } catch (error) {
      toast.error("Failed to export CSV");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Security Alerts</h1>

      {/* LOADING STATE */}
      {loading && alerts.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
          <span className="ml-4 text-text-secondary">Loading alerts...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="text-red-700 font-semibold mb-1">
            Failed to load alerts
          </div>
          <div className="text-red-600 text-sm">{error.message}</div>
          <div className="text-red-500 text-xs mt-2">
            Make sure the backend is running on http://localhost:8000
          </div>
        </div>
      ) : null}

      {/* STATS SUMMARY */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Total Alerts</div>
          <div className="text-3xl font-bold">{alerts.length}</div>
        </div>

        <div className="bg-white border-2 border-red-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Critical</div>
          <div className="text-3xl font-bold text-red-600">
            {alerts.filter((a) => a.severity === "critical").length}
          </div>
        </div>

        <div className="bg-white border-2 border-orange-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Warnings</div>
          <div className="text-3xl font-bold text-orange-600">
            {alerts.filter((a) => a.severity === "warning").length}
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white rounded-xl border-2 border-gray-200 p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* ALERTS FEED */}
      <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
        <h2 className="text-xl font-bold mb-4">
          Recent Alerts
          {alerts.length > 0 && (
            <span className="ml-2 text-sm font-normal text-gray-500">
              (Real-time via WebSocket)
            </span>
          )}
        </h2>

        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {filteredAlerts.length === 0 && alerts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-lg font-semibold mb-2">No alerts yet</div>
              <div className="text-sm">
                Waiting for security alerts from backend...
              </div>
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No alerts match your filters
            </div>
          ) : (
            filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`border-l-4 rounded-lg p-4 ${getSeverityColor(alert.severity)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">
                        {getSeverityIcon(alert.severity)}
                      </span>
                      <span className="font-bold">{alert.type}</span>
                      <span className="text-xs bg-white px-2 py-1 rounded">
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>

                    <div className="text-sm mb-2">{alert.message}</div>

                    <div className="flex items-center gap-4 text-xs">
                      <span>
                        Source: <strong>{alert.source}</strong> (
                        {alert.source_ip || "N/A"})
                      </span>
                      <span>
                        Action:{" "}
                        <strong className="text-green-700">
                          {alert.action}
                        </strong>
                      </span>
                      <span className="text-gray-500">
                        {formatDistanceToNow(new Date(alert.timestamp), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
