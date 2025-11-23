import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { API_CONFIG } from '@/config/api';

interface SocketState {
  connected: boolean;
  status: string;
  qr: string | null;
  clientId: string | null;
}

interface UseClientSocketReturn extends SocketState {
  sendMessage: (event: string, data: any) => void;
  requestQR: () => void;
  socket: Socket | null;
}

// Global socket instance to prevent duplicates
let globalSocket: Socket | null = null;
let currentClientId: string | null = null;

export const useClientSocket = (clientId: string | null): UseClientSocketReturn => {
  const [socketState, setSocketState] = useState<SocketState>({
    connected: false,
    status: 'disconnected',
    qr: null,
    clientId: null
  });

  const mountedRef = useRef(true);

  // Clean update function that checks if component is still mounted
  const updateSocketState = useCallback((updates: Partial<SocketState>) => {
    if (mountedRef.current) {
      setSocketState(prev => ({ ...prev, ...updates }));
    }
  }, []);

  // Send message function
  const sendMessage = useCallback((event: string, data: any) => {
    if (globalSocket?.connected) {
      globalSocket.emit(event, data);
    }
  }, []);

  // Request QR function
  const requestQR = useCallback(() => {
    if (clientId && globalSocket?.connected) {
      sendMessage('request-qr', clientId);
    }
  }, [clientId, sendMessage]);

  // Initialize socket connection
  const initializeSocket = useCallback(() => {
    if (!clientId) {
      return;
    }

    // Create socket if it doesn't exist
    if (!globalSocket) {
      globalSocket = io(API_CONFIG.CHAT_BASE_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 500,
        reconnectionDelayMax: 2000,
        timeout: 10000,
        forceNew: false,
        upgrade: true,
        rememberUpgrade: false
      });

      // Set up global event handlers
      globalSocket.on('connect', () => {
        if (mountedRef.current) {
          setSocketState(prev => ({ ...prev, connected: true, status: 'connected' }));
          
          // Auto-join room for current client
          if (currentClientId) {
            globalSocket?.emit('join-client-room', currentClientId);
          }
        }
      });

      globalSocket.on('disconnect', (reason) => {
        if (mountedRef.current) {
          setSocketState(prev => ({ ...prev, connected: false, status: 'disconnected' }));
        }
      });

      globalSocket.on('connect_error', (err) => {
        if (mountedRef.current) {
          setSocketState(prev => ({ ...prev, connected: false, status: 'error' }));
        }
      });

      globalSocket.on('session-status', (data) => {
        if (mountedRef.current) {
          const status = Array.isArray(data) ? data[0]?.status : data?.status;
          if (status) {
            setSocketState(prev => ({ ...prev, status: status }));
          }
        }
      });

      globalSocket.on('qr', (data) => {
        if (mountedRef.current) {
          // Extract QR from the data - it could be data.qr or just data if it's a string
          const qrData = typeof data === 'string' ? data : data?.qr;
          if (qrData) {
            setSocketState(prev => ({ ...prev, qr: qrData, status: 'qr' }));
          }
        }
      });

      // Add ready event handler
      globalSocket.on('ready', (data) => {
        if (mountedRef.current) {
          setSocketState(prev => ({ ...prev, status: 'ready' }));
        }
      });
    }

    // Connect if not already connected
    if (!globalSocket.connected) {
      globalSocket.connect();
    }
  }, [clientId]);

  // Handle clientId changes and room management
  useEffect(() => {
    if (!clientId) {
      if (mountedRef.current) {
        setSocketState(prev => ({ ...prev, clientId: null }));
      }
      return;
    }

    // Leave previous room if clientId changed
    if (currentClientId && currentClientId !== clientId && globalSocket?.connected) {
      globalSocket.emit('leave-client-room', currentClientId);
    }

    // Update current clientId and state
    currentClientId = clientId;
    if (mountedRef.current) {
      setSocketState(prev => ({ ...prev, clientId }));
    }

    // Initialize socket only once
    initializeSocket();

    // Join new room only if socket is already connected
    if (globalSocket?.connected) {
      globalSocket.emit('join-client-room', clientId);
    }

    return () => {
      // Leave room when component unmounts or clientId changes
      if (clientId && globalSocket?.connected) {
        globalSocket.emit('leave-client-room', clientId);
      }
    };
  }, [clientId, initializeSocket]);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return {
    ...socketState,
    sendMessage,
    requestQR,
    socket: globalSocket
  };
};

// Utility function to cleanup global socket (for app-level cleanup)
export const cleanupGlobalSocket = () => {
  if (globalSocket) {
    globalSocket.disconnect();
    globalSocket = null;
    currentClientId = null;
  }
};