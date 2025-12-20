// Network Topology Types
export interface TopologyNode {
  id: string;
  type: "switch" | "host" | "controller";
  label: string;
  status: "safe" | "attack" | "warning";
  ip?: string;
  mac?: string;
  port?: number;
  packets_per_sec?: number;
  bytes_per_sec?: number;
  total_packets?: number;
  dropped_packets?: number;
  latency_ms?: number;
  jitter_ms?: number;
  packet_loss_percent?: number;
  uptime_seconds?: number;
  connected_to?: string[];
  ports?: Array<{
    port_id: number;
    connected_to: string;
    status: string;
  }>;
  attack_type?: string;
  attack_started?: string;
  blocked?: boolean;
  threat_level?: "low" | "medium" | "high";
  openflow_version?: string;
  connected_switches?: number;
  total_flows?: number;
  ai_models?: {
    sentinel?: { enabled: boolean; last_prediction?: string };
    analyst?: { enabled: boolean; accuracy?: number };
    navigator?: { enabled: boolean; reroutes?: number };
  };
}

export interface TopologyEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  congestion?: "low" | "medium" | "high";
  latency_ms?: number;
  bandwidth_gbps?: number;
  utilization_percent?: number;
  packets_per_sec?: number;
  bytes_per_sec?: number;
  errors?: number;
  status?: "active" | "blocked" | "inactive";
  source_port?: number;
  target_port?: number;
}

// Backend Switch format
export interface BackendSwitch {
  id: string;
  dpid: number;
  role?: string;
}

// Backend Host format
export interface BackendHost {
  id: string;
  ip: string;
  switch: string;
  mac: string;
}

// Backend Link format
export interface BackendLink {
  from: string;
  to: string;
  bw_mbps?: number;
  delay_ms?: number;
}

// Topology can be in two formats:
// 1. Backend format: { type: 'topology', switches: [...], hosts: [...], links: [...] }
// 2. Frontend format: { nodes: [...], edges: [...] }
export interface Topology {
  type?: string;
  // Backend format
  switches?: BackendSwitch[];
  hosts?: BackendHost[];
  links?: BackendLink[];
  // Frontend format
  nodes?: TopologyNode[];
  edges?: TopologyEdge[];
  // Common
  timestamp?: string;
  network_status?: string;
}

// Metrics Types
export interface Metrics {
  threats_blocked: number;
  threats_blocked_1h: number;
  efficacy_percent: number;
  active_nodes: number;
  total_nodes: number;
}

// Alert Types
export interface Alert {
  id: string;
  timestamp: string;
  severity: "critical" | "warning" | "info";
  type: string;
  source?: string;
  source_ip?: string;
  source_mac?: string;
  destination?: string;
  destination_ip?: string;
  destination_port?: number;
  action: string;
  attack_type?: string;
  packets_detected?: number;
  duration_seconds?: number;
  ai_model?: string;
  confidence?: number;
  message: string;
  details?: string;
  original_path?: string[];
  new_path?: string[];
  reason?: string;
  latency_before?: number;
  latency_after?: number;
  active_nodes?: number;
  total_nodes?: number;
  avg_latency?: number;
  total_flows?: number;
}

export interface AlertsResponse {
  alerts: Alert[];
  total: number;
  page: number;
  limit: number;
}

// Analytics Types
export interface AttackTimelineData {
  hour: string;
  count: number;
}

export interface AttackTypeDistribution {
  type: string;
  count: number;
  percentage: number;
}

// System Status Types
export interface SystemStatus {
  network_running: boolean;
  attack_running?: boolean;
  ai_models: {
    sentinel: {
      enabled: boolean;
      status: string;
      last_check?: number;
      accuracy?: number;
    };
    analyst: {
      enabled: boolean;
      status: string;
      last_check?: number;
      accuracy?: number;
    };
    navigator: {
      enabled: boolean;
      status: string;
      last_check?: number;
      reroutes?: number;
    };
  };
  traffic_generation: {
    enabled: boolean;
    flows_per_second: number;
  };
  last_action?: {
    action: string;
    timestamp: number;
    user?: string;
  };
  system_state?: string;
}

// Attack Control Types
export interface AttackConfig {
  type: "syn_flood" | "volumetric" | "port_scan";
  target: string;
  duration: number;
  intensity: number;
}

export interface AttackResponse {
  success: boolean;
  message: string;
  attack_id?: string;
  estimated_end?: string;
  duration_seconds?: number;
}
