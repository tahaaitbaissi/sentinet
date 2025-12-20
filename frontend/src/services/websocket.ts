// WebSocket Service for Real-time Backend Communication
// Handles: topology_update, stats_update, security_alert, command_queued

type WebSocketMessageType =
  | 'topology_update'
  | 'stats_update'
  | 'security_alert'
  | 'command_queued'
  | 'route_event';

interface WebSocketMessage {
  type: WebSocketMessageType;
  timestamp?: number;
  data?: any;
}

type MessageHandler = (data: any) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectInterval: number = 5000; // 5 seconds
  private reconnectTimeout: any | null = null;
  private handlers: Map<WebSocketMessageType, Set<MessageHandler>> = new Map();
  private isIntentionallyClosed: boolean = false;
  private connectionAttempts: number = 0;
  private maxReconnectAttempts: number = 10;

  constructor(url: string = 'ws://localhost:8000/ws') {
    this.url = url;
    console.log('🔌 WebSocket Service initialized with URL:', url);
  }

  // Connect to WebSocket
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('⚠️ WebSocket already connected');
      return;
    }

    this.isIntentionallyClosed = false;
    console.log(`🔄 Connecting to WebSocket... (attempt ${this.connectionAttempts + 1})`);

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('✅ WebSocket connected successfully');
        this.connectionAttempts = 0; // Reset on successful connection
        // Request initial topology
        this.send({ type: 'request_topology' });
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          console.log(`📨 WebSocket message received:`, message.type);
          this.handleMessage(message);
        } catch (error) {
          console.error('❌ Failed to parse WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
      };

      this.ws.onclose = (event) => {
        console.log(`🔴 WebSocket closed (code: ${event.code}, reason: ${event.reason})`);
        this.ws = null;

        // Attempt reconnection if not intentionally closed
        if (!this.isIntentionallyClosed && this.connectionAttempts < this.maxReconnectAttempts) {
          this.connectionAttempts++;
          console.log(`🔄 Reconnecting in ${this.reconnectInterval / 1000}s...`);
          this.reconnectTimeout = setTimeout(() => {
            this.connect();
          }, this.reconnectInterval);
        } else if (this.connectionAttempts >= this.maxReconnectAttempts) {
          console.error('❌ Max reconnection attempts reached. Please check backend.');
        }
      };
    } catch (error) {
      console.error('❌ Failed to create WebSocket connection:', error);
      this.scheduleReconnect();
    }
  }

  // Disconnect WebSocket
  disconnect(): void {
    this.isIntentionallyClosed = true;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      console.log('🔴 Disconnecting WebSocket...');
      this.ws.close();
      this.ws = null;
    }
  }

  // Schedule reconnection
  private scheduleReconnect(): void {
    if (this.reconnectTimeout) return;
    if (this.connectionAttempts >= this.maxReconnectAttempts) return;

    this.connectionAttempts++;
    console.log(`🔄 Scheduling reconnect in ${this.reconnectInterval / 1000}s...`);
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      this.connect();
    }, this.reconnectInterval);
  }

  // Send message to WebSocket
  send(message: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
      console.log('📤 WebSocket message sent:', message);
    } else {
      console.warn('⚠️ WebSocket not connected, cannot send message');
    }
  }

  // Handle incoming message
  private handleMessage(message: WebSocketMessage): void {
    const { type, data } = message;

    // Get handlers for this message type
    const handlers = this.handlers.get(type);
    if (handlers && handlers.size > 0) {
      console.log(`🎯 Dispatching ${type} to ${handlers.size} handler(s)`);
      handlers.forEach(handler => {
        try {
          handler(data || message);
        } catch (error) {
          console.error(`❌ Error in ${type} handler:`, error);
        }
      });
    } else {
      console.warn(`⚠️ No handlers registered for message type: ${type}`);
    }
  }

  // Subscribe to message type
  on(type: WebSocketMessageType, handler: MessageHandler): () => void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set());
    }
    this.handlers.get(type)!.add(handler);
    console.log(`📝 Handler registered for: ${type} (total: ${this.handlers.get(type)!.size})`);

    // Return unsubscribe function
    return () => {
      const handlers = this.handlers.get(type);
      if (handlers) {
        handlers.delete(handler);
        console.log(`📝 Handler unregistered for: ${type} (remaining: ${handlers.size})`);
        if (handlers.size === 0) {
          this.handlers.delete(type);
        }
      }
    };
  }

  // Remove all handlers for a type
  off(type: WebSocketMessageType): void {
    this.handlers.delete(type);
    console.log(`📝 All handlers removed for: ${type}`);
  }

  // Get connection status
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  // Get connection state
  getState(): string {
    if (!this.ws) return 'DISCONNECTED';
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING: return 'CONNECTING';
      case WebSocket.OPEN: return 'CONNECTED';
      case WebSocket.CLOSING: return 'CLOSING';
      case WebSocket.CLOSED: return 'DISCONNECTED';
      default: return 'UNKNOWN';
    }
  }

  // Reset connection attempts (useful after manual reconnect)
  resetConnectionAttempts(): void {
    this.connectionAttempts = 0;
  }
}

// Export singleton instance
const wsService = new WebSocketService();
export default wsService;
