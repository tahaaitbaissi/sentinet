import axios from "axios";
import type { Topology, Alert } from "../types";

const API_BASE_URL = (import.meta as any).env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false,
});

// Log API base URL on startup
console.log("🔗 API Base URL:", API_BASE_URL);

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.debug(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("[API] Request error:", error);
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(
      `[API] ✅ ${response.config.method?.toUpperCase()} ${response.config.url} - Status: ${response.status}`,
    );
    return response;
  },
  (error) => {
    if (
      error.code === "ECONNREFUSED" ||
      error.message.includes("Network Error")
    ) {
      console.error(
        "[API] ❌ Backend not running! Start it with: cd backend && python main.py",
      );
      console.error("[API] ❌ Backend should be at:", API_BASE_URL);
    } else {
      console.error(
        "[API] ❌ Response error:",
        error.response?.data || error.message,
      );
      console.error("[API] ❌ Status:", error.response?.status);
      console.error("[API] ❌ URL:", error.config?.url);
    }
    return Promise.reject(error);
  },
);

export const apiService = {
  // Topology - GET /api/topology
  async getTopology(): Promise<Topology> {
    console.log("📡 [API] GET /api/topology");
    const response = await api.get<Topology>("/api/topology");
    console.log("✅ [API] Topology received:");
    console.log("Response data:", response.data);
    console.log("Topology structure:", {
      type: response.data?.type,
      switches: response.data?.switches?.length || 0,
      hosts: response.data?.hosts?.length || 0,
      links: response.data?.links?.length || 0,
      nodes: response.data?.nodes?.length || 0,
      edges: response.data?.edges?.length || 0,
    });
    return response.data;
  },



  // Alert History - GET /api/history/alerts?limit=50
  async getAlertHistory(limit: number = 50): Promise<Alert[]> {
    console.log(`📡 [API] GET /api/history/alerts?limit=${limit}`);
    const response = await api.get<any[]>(
      `/api/history/alerts?limit=${limit}`,
    );
    console.log(
      `✅ [API] Alert history received: ${response.data.length} alerts`,
    );

    // Transform backend format to frontend Alert type
    // Backend returns: { id, timestamp (float), attacker_ip, target_ip, severity, action_taken, created_at }
    return response.data.map((backendAlert: any): Alert => ({
      id: backendAlert.id?.toString() || Date.now().toString(),
      // Backend timestamp is Unix seconds (float), convert to ISO string
      timestamp: backendAlert.timestamp
        ? new Date(backendAlert.timestamp * 1000).toISOString()
        : backendAlert.created_at || new Date().toISOString(),
      severity: (backendAlert.severity?.toLowerCase() || "warning") as "critical" | "warning" | "info",
      type: backendAlert.attack_type || "security_alert",
      source: backendAlert.attacker_ip,
      source_ip: backendAlert.attacker_ip,
      destination: backendAlert.target_ip,
      destination_ip: backendAlert.target_ip,
      action: backendAlert.action_taken || "BLOCK",
      attack_type: backendAlert.attack_type || "DDoS Attack",
      ai_model: "Sentinel",
      message: `Attack from ${backendAlert.attacker_ip} to ${backendAlert.target_ip} - ${backendAlert.action_taken}`,
    }));
  },

  // Manual IP Block - POST /api/control/block-ip
  async blockIP(
    ip: string,
    duration: number = 60,
  ): Promise<{ status: string; message: string; queue_size: number }> {
    console.log(
      `📡 [API] POST /api/control/block-ip - IP: ${ip}, Duration: ${duration}s`,
    );
    const response = await api.post("/api/control/block-ip", { ip, duration });
    console.log("✅ [API] Block command queued:", response.data);
    return response.data;
  },

  // View Command Queue - GET /api/control/queue
  async getCommandQueue(): Promise<{
    queue_size: number;
    commands: Array<any>;
  }> {
    console.log("📡 [API] GET /api/control/queue");
    const response = await api.get("/api/control/queue");
    console.log(`✅ [API] Command queue: ${response.data.queue_size} commands`);
    return response.data;
  },

  // Health Check - GET /api/health
  async healthCheck(): Promise<{
    status: string;
    connected_clients: number;
    timestamp: number;
  }> {
    const response = await api.get("/api/health");
    return response.data;
  },
};

export default apiService;
