import React, { useEffect, useState, useCallback } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { apiService } from '../../services/api';
import clsx from 'clsx';

interface BackendStatusProps {
  className?: string;
}

export const BackendStatus: React.FC<BackendStatusProps> = ({ className = '' }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [connectedClients, setConnectedClients] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  const checkBackend = useCallback(async () => {
    setIsChecking(true);
    try {
      const response = await apiService.healthCheck();
      console.log('✅ Backend health check passed:', response);
      setIsConnected(response.status === 'healthy');
      setConnectedClients(response.connected_clients || 0);
      setLastCheck(new Date());
    } catch (error) {
      console.error('❌ Backend health check failed:', error);
      setIsConnected(false);
      setConnectedClients(0);
      setLastCheck(new Date());
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    // Initial check
    checkBackend();

    // Check every 5 seconds
    const interval = setInterval(checkBackend, 5000);

    return () => clearInterval(interval);
  }, [checkBackend]);

  return (
    <div className={clsx('flex items-center gap-2', className)}>
      <button
        onClick={checkBackend}
        disabled={isChecking}
        className={clsx(
          'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
          isConnected
            ? 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
            : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
        )}
        title={isConnected ? 'Backend is connected' : 'Backend is not running. Start it with: python3.9 backend/main.py'}
      >
        {isChecking ? (
          <RefreshCw className="w-4 h-4 animate-spin" />
        ) : isConnected ? (
          <Wifi className="w-4 h-4" />
        ) : (
          <WifiOff className="w-4 h-4" />
        )}
        <span>
          {isConnected ? 'Backend Connected' : 'Backend Disconnected'}
        </span>
      </button>
      
      {isConnected && connectedClients > 0 && (
        <span className="text-xs text-text-muted hidden md:inline">
          {connectedClients} client{connectedClients !== 1 ? 's' : ''}
        </span>
      )}
      
      {lastCheck && (
        <span className="text-xs text-text-muted hidden lg:inline">
          Last: {lastCheck.toLocaleTimeString()}
        </span>
      )}
    </div>
  );
};

