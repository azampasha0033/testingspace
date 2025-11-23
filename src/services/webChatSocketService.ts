import { io, Socket } from 'socket.io-client';

class WebChatSocketService {
  private socket: Socket | null = null;
  private readonly baseUrl = 'https://whatschat.nexoratool.com';

  getInstance(): Socket | null {
    if (!this.socket) {
      //console.log('🔌 Creating web chat socket connection to:', this.baseUrl);
      
      this.socket = io(this.baseUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 20000,
      });

      this.setupConnectionHandlers();
    }
    
    return this.socket;
  }

  private setupConnectionHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      //console.log('✅ Web chat socket connected');
    });

    this.socket.on('connect_error', (err) => {
      console.error('❌ Web chat connection error:', err.message || err);
    });

    this.socket.on('disconnect', (reason) => {
      //console.log('🔌 Web chat socket disconnected:', reason);
    });
  }

  connect() {
    const socket = this.getInstance();
    if (socket && !socket.connected) {
      //console.log('🔗 Connecting web chat socket');
      socket.connect();
    }
  }

  disconnect() {
    if (this.socket) {
      //console.log('🔌 Disconnecting web chat socket');
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinClientRoom(clientId: string) {
    if (this.socket && clientId) {
      //console.log('🔗 Joining web chat room for clientId:', clientId);
      this.socket.emit('join-room', clientId);
    }
  }

  sendAgentReply(clientId: string, chatId: string, body: string) {
    if (this.socket) {
      //console.log('📤 Sending agent reply:', { clientId, chatId, body });
      this.socket.emit('agent-reply', { clientId, chatId, body });
    }
  }

  on(event: string, callback: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  get connected() {
    return this.socket?.connected || false;
  }
}

export const webChatSocketService = new WebChatSocketService();