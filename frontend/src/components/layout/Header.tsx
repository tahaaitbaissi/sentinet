import React from "react";

import wsService from "../../services/websocket";

export const Header: React.FC = () => {
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [wsConnected, setWsConnected] = React.useState(false);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Monitor WebSocket connection status
  React.useEffect(() => {
    const checkConnection = () => {
      setWsConnected(wsService.isConnected());
    };

    // Check immediately
    checkConnection();

    // Check every second
    const interval = setInterval(checkConnection, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-bg-surface border-b border-border-default shadow-sm">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <img
            src="/assets/logo.png"
            alt="Sentinet"
            className="h-16 w-auto"
            style={{ height: "64px" }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <div>
            <h1 className="text-xl font-bold text-text-primary">Sentinet</h1>
            <p className="text-xs text-text-muted">
              AI-Powered SDN Security Dashboard
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="text-right">
            <div className="text-sm font-medium text-text-primary">
              {currentTime.toLocaleTimeString()}
            </div>
            <div className="text-xs text-text-muted">
              {currentTime.toLocaleDateString()}
            </div>
          </div>

          {/* WEBSOCKET CONNECTION STATUS */}
          {wsConnected ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border-2 border-green-500 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-green-700">
                Backend Connected
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border-2 border-red-500 rounded-lg">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-sm font-semibold text-red-700">
                Backend Disconnected
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
