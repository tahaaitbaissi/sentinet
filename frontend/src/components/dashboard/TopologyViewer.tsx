import React, { useEffect, useState, useRef } from "react";
import CytoscapeComponent from "react-cytoscapejs";
import cytoscape from "cytoscape";
import dagre from "cytoscape-dagre";
import { useTopology } from "../../hooks/useTopology";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { NodeDetailsPanel } from "./NodeDetailsPanel";
import { TopologyNode, TopologyEdge } from "../../types";
import wsService from "../../services/websocket";

// Register dagre layout
cytoscape.use(dagre);

// Route info type with color
interface ActiveRoute {
  path: string[];
  srcMac: string;
  dstMac: string;
  srcHost?: string;
  dstHost?: string;
  timestamp: number;
  colorIndex: number;
}

// Rotating colors for multiple routes
const ROUTE_COLORS = [
  { primary: "#10B981", gradient: "linear-gradient(135deg, #10B981 0%, #059669 100%)", shadow: "rgba(16, 185, 129, 0.4)" },
  { primary: "#F59E0B", gradient: "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)", shadow: "rgba(245, 158, 11, 0.4)" },
  { primary: "#8B5CF6", gradient: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)", shadow: "rgba(139, 92, 246, 0.4)" },
];

export const TopologyViewer: React.FC = () => {
  const { topology, loading, error } = useTopology();
  const [cy, setCy] = useState<cytoscape.Core | null>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [attackedNodes, setAttackedNodes] = useState<Set<string>>(new Set());
  const [activeRoutes, setActiveRoutes] = useState<ActiveRoute[]>([]);
  const attackTimeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const routeTimeouts = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const colorIndexRef = useRef(0);

  // Subscribe to route_event to highlight Navigator paths
  useEffect(() => {
    console.log("🔌 [TopologyViewer] Subscribing to route_event for path highlighting...");

    const unsubscribe = wsService.on("route_event", (message) => {
      console.log("🛤️ [TopologyViewer] Route event received!");

      const routeData = message.data || message;
      const path = routeData.path || [];

      if (path.length > 0 && cy && topology) {
        console.log("🎯 [TopologyViewer] Highlighting path:", path);

        // Get next color index (rotate through 0, 1, 2)
        const colorIndex = colorIndexRef.current;
        colorIndexRef.current = (colorIndexRef.current + 1) % ROUTE_COLORS.length;
        const routeId = Date.now();
        const colorClass = `route-color-${colorIndex}`;

        // Find host names from MACs
        const hosts = topology.hosts || [];
        const srcHost = hosts.find((h: any) => h.mac === routeData.src_mac);
        const dstHost = hosts.find((h: any) => h.mac === routeData.dst_mac);

        // Create new route entry
        const newRoute: ActiveRoute = {
          path: path,
          srcMac: routeData.src_mac,
          dstMac: routeData.dst_mac,
          srcHost: srcHost?.id || routeData.src_mac?.slice(-5),
          dstHost: dstHost?.id || routeData.dst_mac?.slice(-5),
          timestamp: routeId,
          colorIndex: colorIndex
        };

        // Add to active routes (keep max 3)
        setActiveRoutes(prev => [...prev.slice(-2), newRoute]);

        // Build full path including hosts: [srcHost, ...switches, dstHost]
        const fullPath = [];
        if (srcHost?.id) fullPath.push(srcHost.id);
        fullPath.push(...path);
        if (dstHost?.id) fullPath.push(dstHost.id);

        // Highlight edges along the FULL path (including host connections)
        for (let i = 0; i < fullPath.length - 1; i++) {
          const from = fullPath[i];
          const to = fullPath[i + 1];

          const edges = cy.edges().filter((edge: any) => {
            const source = edge.data('source');
            const target = edge.data('target');
            return (source === from && target === to) ||
              (source === to && target === from);
          });

          edges.forEach((edge: any) => {
            // Remove other route colors, add this one
            edge.removeClass('route-color-0 route-color-1 route-color-2 route-forward route-backward');
            edge.addClass(colorClass);

            // Add direction class for arrow styling
            const source = edge.data('source');
            if (source === from) {
              edge.addClass('route-forward');
            } else {
              edge.addClass('route-backward');
            }
            console.log(`✅ Highlighted edge: ${from} → ${to} (color ${colorIndex})`);
          });
        }

        // Clear this route after 5 seconds
        const timeout = setTimeout(() => {
          if (cy) {
            cy.edges().removeClass(`${colorClass} route-forward route-backward`);
            setActiveRoutes(prev => prev.filter(r => r.timestamp !== routeId));
            console.log(`🔄 [TopologyViewer] Route ${colorIndex} cleared`);
          }
          routeTimeouts.current.delete(routeId);
        }, 5000);

        routeTimeouts.current.set(routeId, timeout);
      }
    });

    return () => {
      console.log("🔌 [TopologyViewer] Unsubscribing from route_event");
      unsubscribe();
      // Clear all route timeouts
      routeTimeouts.current.forEach((timeout) => clearTimeout(timeout));
      routeTimeouts.current.clear();
    };
  }, [cy]);

  // Subscribe to security alerts to flash attacked nodes
  useEffect(() => {
    console.log("🔌 [TopologyViewer] Subscribing to security_alert for node flashing...");

    const unsubscribe = wsService.on("security_alert", (message) => {
      console.log("🚨 [TopologyViewer] Attack alert received - flashing nodes!");

      const alertData = message.data || message;
      const attackerIp = alertData.attacker_ip;
      const targetIp = alertData.target_ip;

      // Find nodes by IP and mark them as attacked
      if (cy && topology) {
        // Find nodes with matching IP
        const nodesToFlash: string[] = [];

        // Check hosts for matching IPs
        const hosts = topology.hosts || [];
        hosts.forEach((host: any) => {
          if (host.ip === attackerIp || host.ip === targetIp) {
            nodesToFlash.push(host.id);
          }
        });

        // Also check nodes array if present
        const nodes = topology.nodes || [];
        nodes.forEach((node: any) => {
          if (node.ip === attackerIp || node.ip === targetIp) {
            nodesToFlash.push(node.id);
          }
        });

        console.log("🎯 [TopologyViewer] Nodes to flash:", nodesToFlash);

        // Update attack status for each node
        nodesToFlash.forEach((nodeId) => {
          // Clear any existing timeout for this node
          const existingTimeout = attackTimeouts.current.get(nodeId);
          if (existingTimeout) {
            clearTimeout(existingTimeout);
          }

          // Set node status to attack
          setAttackedNodes((prev) => new Set(prev).add(nodeId));

          // Update Cytoscape node data
          const cyNode = cy.getElementById(nodeId);
          if (cyNode.length > 0) {
            cyNode.data('status', 'attack');
            console.log(`✅ [TopologyViewer] Node ${nodeId} set to attack status`);
          }

          // Clear attack status after 30 seconds
          const timeout = setTimeout(() => {
            setAttackedNodes((prev) => {
              const next = new Set(prev);
              next.delete(nodeId);
              return next;
            });
            const cyNode = cy.getElementById(nodeId);
            if (cyNode.length > 0) {
              cyNode.data('status', 'safe');
              console.log(`✅ [TopologyViewer] Node ${nodeId} cleared to safe status`);
            }
            attackTimeouts.current.delete(nodeId);
          }, 30000);

          attackTimeouts.current.set(nodeId, timeout);
        });
      }
    });

    return () => {
      console.log("🔌 [TopologyViewer] Unsubscribing from security_alert");
      unsubscribe();
      // Clear all timeouts on unmount
      attackTimeouts.current.forEach((timeout) => clearTimeout(timeout));
      attackTimeouts.current.clear();
    };
  }, [cy, topology]);

  // Convert topology to Cytoscape elements
  const elements = React.useMemo(() => {
    console.log(
      "🔄 [TopologyViewer] Converting topology to Cytoscape elements...",
    );
    console.log("Raw topology data:", topology);

    if (!topology) {
      console.warn("⚠️ [TopologyViewer] Topology is null/undefined");
      return [];
    }

    // Handle different backend data structures
    // Backend might send: { switches: [...], hosts: [...], links: [...] }
    // or { nodes: [...], edges: [...] }
    const switches = topology.switches || [];
    const hosts = topology.hosts || [];
    const links = topology.links || [];
    const rawNodes = topology.nodes || [];
    const rawEdges = topology.edges || [];

    console.log("Topology structure:", {
      switches: switches.length,
      hosts: hosts.length,
      links: links.length,
      nodes: rawNodes.length,
      edges: rawEdges.length,
    });

    let nodes: any[] = [];
    let edges: any[] = [];

    // If backend sends switches/hosts/links format
    if (switches.length > 0 || hosts.length > 0) {
      console.log("Using switches/hosts/links format");

      // Convert switches to nodes
      nodes = [
        ...switches.map((sw: any) => ({
          data: {
            id: sw.id,
            label: sw.id,
            type: "switch",
            status: "safe",
            dpid: sw.dpid,
            role: sw.role,
          },
        })),
        // Convert hosts to nodes
        ...hosts.map((host: any) => ({
          data: {
            id: host.id,
            label: host.id,
            type: "host",
            status: "safe",
            ip: host.ip,
            mac: host.mac,
            switch: host.switch,
          },
        })),
      ];

      // Convert links to edges
      edges = links.map((link: any, idx: number) => ({
        data: {
          id: `e${idx}`,
          source: link.from,
          target: link.to,
          label: link.delay_ms ? `${link.delay_ms}ms` : "",
          bw_mbps: link.bw_mbps,
          delay_ms: link.delay_ms,
        },
      }));

      // Connect each host to its switch
      const hostEdges = hosts
        .filter((h: any) => !!h.switch)
        .map((h: any, idx: number) => ({
          data: {
            id: `eh${idx}-${h.id}-${h.switch}`,
            source: h.id,
            target: h.switch,
            label: "",
          },
        }));

      edges = [...edges, ...hostEdges];
    }
    // If backend sends nodes/edges format
    else if (rawNodes.length > 0) {
      console.log("Using nodes/edges format");

      nodes = rawNodes.map((node: TopologyNode) => ({
        data: {
          ip: node.ip,
          mac: node.mac,
          ...node,
        },
      }));

      edges = rawEdges.map((edge: TopologyEdge) => ({
        data: {
          label: edge.label || (edge.latency_ms ? `${edge.latency_ms}ms` : ""),
          ...edge,
        },
      }));
    } else {
      console.warn("⚠️ [TopologyViewer] No valid topology data found");
      return [];
    }

    console.log(
      `✅ [TopologyViewer] Converted ${nodes.length} nodes and ${edges.length} edges`,
    );
    return [...nodes, ...edges];
  }, [topology]);

  // CYTOSCAPE STYLESHEET - USE REAL ASSETS
  const stylesheet: any[] = [
    // BASE NODE STYLE
    {
      selector: "node",
      style: {
        label: "data(label)",
        "text-valign": "bottom",
        "text-halign": "center",
        "text-margin-y": 10,
        color: "#1A1A1A",
        "font-size": 14,
        "font-weight": 700,
        "text-background-color": "#FFFFFF",
        "text-background-opacity": 1,
        "text-background-padding": "5px",
        "text-border-width": 1,
        "text-border-color": "#E1E4E8",
        "text-border-opacity": 1,
      },
    },

    // CONTROLLER NODE - controller.png
    {
      selector: 'node[type="controller"]',
      style: {
        "background-image": "/assets/controller.png",
        "background-fit": "contain",
        width: 100,
        height: 100,
        "border-width": 4,
        "border-color": "#0066FF",
      },
    },

    // SWITCH NODES - switch.png
    {
      selector: 'node[type="switch"]',
      style: {
        "background-image": "/assets/switch.png",
        "background-fit": "contain",
        width: 80,
        height: 80,
        "border-width": 3,
        "border-color": "#0066FF",
      },
    },

    // ROUTER NODES - router.png
    {
      selector: 'node[type="router"]',
      style: {
        "background-image": "/assets/router.png",
        "background-fit": "contain",
        width: 80,
        height: 80,
        "border-width": 3,
        "border-color": "#0066FF",
      },
    },

    // HOST NODES (SAFE) - safe-pc.png
    {
      selector: 'node[type="host"][status="safe"]',
      style: {
        "background-image": "/assets/safe-pc.png",
        "background-fit": "contain",
        width: 70,
        height: 70,
        "border-width": 3,
        "border-color": "#00D084",
      },
    },

    // HOST NODES (UNDER ATTACK) - attacked-pc.png
    {
      selector: 'node[type="host"][status="attack"]',
      style: {
        "background-image": "/assets/attacked-pc.png",
        "background-fit": "contain",
        width: 70,
        height: 70,
        "border-width": 6,
        "border-color": "#FF3B30",
      },
    },

    // EDGES (CONNECTIONS)
    {
      selector: "edge",
      style: {
        width: 3,
        "line-color": "#94A3B8",
        "target-arrow-color": "#94A3B8",
        "target-arrow-shape": "triangle",
        "curve-style": "bezier",
        label: "data(label)",
        "font-size": 11,
        color: "#64748B",
        "text-background-color": "#FFFFFF",
        "text-background-opacity": 1,
        "text-background-padding": "3px",
      },
    },

    // ROUTE COLOR STYLES (Navigator path highlighting - rotating colors)
    {
      selector: "edge.route-color-0",
      style: {
        width: 6,
        "line-color": "#10B981",
        "target-arrow-color": "#10B981",
        "source-arrow-color": "#10B981",
        "line-style": "solid",
        "overlay-color": "#10B981",
        "overlay-opacity": 0.3,
        "overlay-padding": 4,
      },
    },
    {
      selector: "edge.route-color-1",
      style: {
        width: 6,
        "line-color": "#F59E0B",
        "target-arrow-color": "#F59E0B",
        "source-arrow-color": "#F59E0B",
        "line-style": "solid",
        "overlay-color": "#F59E0B",
        "overlay-opacity": 0.3,
        "overlay-padding": 4,
      },
    },
    {
      selector: "edge.route-color-2",
      style: {
        width: 6,
        "line-color": "#8B5CF6",
        "target-arrow-color": "#8B5CF6",
        "source-arrow-color": "#8B5CF6",
        "line-style": "solid",
        "overlay-color": "#8B5CF6",
        "overlay-opacity": 0.3,
        "overlay-padding": 4,
      },
    },
    // Directional arrow styles - packet flow direction
    {
      selector: "edge.route-forward",
      style: {
        "target-arrow-shape": "triangle",
        "source-arrow-shape": "none",
      },
    },
    {
      selector: "edge.route-backward",
      style: {
        "target-arrow-shape": "none",
        "source-arrow-shape": "triangle",
      },
    },
  ];

  // LAYOUT CONFIGURATION
  const layout = {
    name: "breadthfirst",
    directed: true,
    spacingFactor: 1.5,
    padding: 50,
    animate: true,
    animationDuration: 1000,
  };

  // HANDLE NODE CLICK
  useEffect(() => {
    if (!cy) return;

    cy.on("tap", "node", (event) => {
      const node = event.target;
      const nodeData = node.data();
      setSelectedNode({
        id: nodeData.id,
        label: nodeData.label,
        type: nodeData.type,
        status: nodeData.status,
        ip: nodeData.ip,
        ...nodeData,
      });
    });

    cy.on("tap", (event) => {
      if (event.target === cy) {
        setSelectedNode(null);
      }
    });
  }, [cy]);

  if (loading && !topology) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ height: "600px" }}
      >
        <LoadingSpinner size="lg" />
        <div className="ml-4 text-text-secondary">
          Waiting for topology data from backend...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ height: "600px" }}
      >
        <div className="text-center">
          <div className="text-red-600 font-bold mb-2">
            Failed to load topology
          </div>
          <div className="text-text-secondary text-sm">{error.message}</div>
          <div className="text-text-muted text-xs mt-2">
            Make sure the backend is running on http://localhost:8000
          </div>
        </div>
      </div>
    );
  }

  if (!topology || elements.length === 0) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ height: "600px" }}
      >
        <div className="text-center">
          <div className="text-text-secondary font-bold mb-2">
            No topology data available
          </div>
          <div className="text-text-muted text-sm">
            Waiting for SDN controller to send topology...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="topology-viewer">
      <div
        className="topology-container"
        style={{
          height: "600px",
          border: "2px solid #E1E4E8",
          borderRadius: "12px",
          backgroundColor: "#F8FAFC",
          position: "relative",
        }}
      >
        <CytoscapeComponent
          elements={elements}
          stylesheet={stylesheet}
          layout={layout}
          style={{ width: "100%", height: "100%" }}
          cy={(cy: any) => setCy(cy)}
        />

        {/* LEGEND */}
        <div
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            background: "white",
            padding: "15px",
            borderRadius: "8px",
            border: "1px solid #E1E4E8",
            fontSize: "13px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            zIndex: 1000,
          }}
        >
          <div
            style={{ fontWeight: 700, marginBottom: "10px", fontSize: "14px" }}
          >
            Legend:
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "5px",
            }}
          >
            <div
              style={{
                width: "15px",
                height: "15px",
                border: "3px solid #00D084",
                borderRadius: "3px",
              }}
            ></div>
            <span>Safe / Normal</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "5px",
            }}
          >
            <div
              style={{
                width: "15px",
                height: "15px",
                border: "3px solid #FF3B30",
                borderRadius: "3px",
              }}
            ></div>
            <span>Under Attack</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "15px",
                height: "15px",
                border: "3px solid #0066FF",
                borderRadius: "3px",
              }}
            ></div>
            <span>Active / Controller</span>
          </div>
        </div>

        {/* NAVIGATOR ROUTE INFO - Multiple routes with colors */}
        {activeRoutes.length > 0 && (
          <div
            style={{
              position: "absolute",
              bottom: "20px",
              left: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              zIndex: 1000,
              maxWidth: "450px",
            }}
          >
            {activeRoutes.map((route) => {
              const color = ROUTE_COLORS[route.colorIndex];
              const fullPath = [route.srcHost, ...route.path, route.dstHost].filter(Boolean);
              return (
                <div
                  key={route.timestamp}
                  style={{
                    background: color.gradient,
                    padding: "10px 14px",
                    borderRadius: "8px",
                    color: "white",
                    fontSize: "12px",
                    boxShadow: `0 4px 12px ${color.shadow}`,
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                    🛤️ Navigator AI Route
                  </div>
                  <div style={{ fontFamily: "monospace", fontSize: "11px", opacity: 0.95 }}>
                    {fullPath.join(" → ")}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* NODE DETAILS PANEL */}
      {selectedNode && (
        <div
          style={{
            marginTop: "20px",
          }}
        >
          <NodeDetailsPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
        </div>
      )}
    </div>
  );
};
