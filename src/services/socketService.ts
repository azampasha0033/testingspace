
import { io, Socket } from 'socket.io-client';
import { API_CONFIG } from '@/config/api';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;

  getInstance(clientId?: string): Socket | null {
    if (!this.socket && clientId) {
      //console.log('🔌 Creating new socket instance for clientId:', clientId);
      //console.log('🔌 Connecting to:', API_CONFIG.CHAT_BASE_URL);
      
      this.socket = io(API_CONFIG.CHAT_BASE_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        autoConnect: false, // Connect manually to avoid duplicates
        forceNew: true, // Force a new connection
        timeout: 20000, // 20 second timeout
        upgrade: true,
        rememberUpgrade: false
      });

      this.setupConnectionHandlers(clientId);
    }
    
    return this.socket;
  }

  private setupConnectionHandlers(clientId: string) {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      //console.log('✅ Socket connected to:', API_CONFIG.CHAT_BASE_URL);
      this.reconnectAttempts = 0;
      this.joinClientRoom(clientId);
    });

    this.socket.on('connect_error', (err) => {
      console.error('❌ Connection error:', err.message || err);
      console.error('❌ Trying to connect to:', API_CONFIG.CHAT_BASE_URL);
      this.reconnectAttempts++;
    });

    this.socket.on('reconnect', (attemptNumber) => {
      //console.log('♻️ Reconnected after', attemptNumber, 'attempts');
      this.joinClientRoom(clientId);
    });

    this.socket.on('disconnect', (reason) => {
      //console.log('🔌 Socket disconnected:', reason);
    });
  }

  connect(clientId: string) {
    const socket = this.getInstance(clientId);
    if (socket && !socket.connected) {
      //console.log('🔗 Connecting socket for clientId:', clientId);
      //console.log('🔗 Socket URL will be:', API_CONFIG.CHAT_BASE_URL);
      socket.connect();
    }
  }

  disconnect() {
    if (this.socket) {
      //console.log('🔌 Disconnecting socket');
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinClientRoom(clientId: string) {
    if (this.socket && clientId) {
      //console.log('🔗 Joining room for clientId:', clientId);
      this.socket.emit('join-client-room', clientId);
    }
  }

  requestQR(clientId: string) {
    if (this.socket && clientId) {
      //console.log('🔄 Requesting QR code for client:', clientId);
      this.socket.emit('request-qr', clientId);
    }
  }

  reloadQR(clientId: string) {
    if (this.socket && clientId) {
      //console.log('🔄 Manual QR reload requested for client:', clientId);
      this.socket.emit('reload-qr', clientId);
      this.socket.emit('request-qr', clientId);
    }
  }

  on(event: string, callback: (...args: any[]) => void) {
    if (this.socket) {
      if (event === 'presence-update') {
        this.socket.on(event, (...args) => {
          console.log('🔵 Socket received presence-update event:', args);
          callback(...args);
        });
      } else {
        this.socket.on(event, callback);
      }
    }
  }

  off(event: string, callback?: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  emit(event: string, ...args: any[]) {
    if (this.socket) {
      this.socket.emit(event, ...args);
    }
  }

  get connected() {
    return this.socket?.connected || false;
  }
}

// Export singleton instance
export const socketService = new SocketService();
