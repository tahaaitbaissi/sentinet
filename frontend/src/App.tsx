import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { Layout } from "./components/layout/Layout";
import { DashboardOverview } from "./components/dashboard/DashboardOverview";
import { TopologyPage } from "./components/topology/TopologyPage";
import { AlertsPage } from "./components/alerts/AlertsPage";
import ControlsPage from "./components/controls/ControlsPage";
import { Toaster } from "react-hot-toast";
import wsService from "./services/websocket";
import { useStats } from "./hooks/useStats";

function App() {
  // Initialize useStats hook to register WebSocket handlers
  useStats();

  // Initialize WebSocket connection on app mount
  useEffect(() => {
    console.log("🚀 [App] Initializing WebSocket connection...");
    wsService.connect();

    // Cleanup: disconnect on unmount
    return () => {
      console.log("🔴 [App] Disconnecting WebSocket...");
      wsService.disconnect();
    };
  }, []);

  return (
    <ErrorBoundary>
      <Layout>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/topology" element={<TopologyPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/controls" element={<ControlsPage />} />
        </Routes>
      </Layout>
    </ErrorBoundary>
  );
}

export default App;
