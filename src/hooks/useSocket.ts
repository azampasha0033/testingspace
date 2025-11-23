import { useEffect, useCallback } from 'react';
import { socketService } from '@/services/socketService';

interface UseSocketOptions {
  onQr?: (data: { qr: string }) => void;
  onSessionStatus?: (data: any[]) => void;
  onNewMessage?: (data: { clientId: string; message: any }) => void;
  onChatUpdated?: (chat: any) => void;
  onChatAssigned?: (data: any) => void;
  onMessageAck?: (data: { id: string; ack: number }) => void;
  onReady?: (data: any) => void;
  onDisconnected?: (data: any) => void;
  onChats?: (chats: any[]) => void;
  onPresenceUpdate?: (data: { id: string; state: string; lastSeen?: number; updatedAt?: number }) => void;
  autoRequestQR?: boolean; // New option to control QR requests
}

export const useSocket = (clientId: string | null, options: UseSocketOptions = {}) => {
  const { autoRequestQR = false, ...eventOptions } = options;

  const joinClientRoom = useCallback(() => {
    if (clientId) {
      socketService.joinClientRoom(clientId);
    }
  }, [clientId]);

  const requestQR = useCallback(() => {
    if (clientId) {
      socketService.requestQR(clientId);
    }
  }, [clientId]);

  const reloadQR = useCallback(() => {
    if (clientId) {
      socketService.reloadQR(clientId);
    }
  }, [clientId]);

  useEffect(() => {
    if (!clientId) {
      return;
    }

    // Connect to socket (will create instance if needed)
    socketService.connect(clientId);

    // Set up event listeners
    const handlers = {
      qr: eventOptions.onQr,
      'session-status': eventOptions.onSessionStatus,
      'new-message': eventOptions.onNewMessage,
      'flow-message': eventOptions.onNewMessage,
      'automated-message': eventOptions.onNewMessage,
      'chat-updated': eventOptions.onChatUpdated,
      'chat-assigned': eventOptions.onChatAssigned,
      'message-ack': eventOptions.onMessageAck,
      ready: eventOptions.onReady,
      disconnected: eventOptions.onDisconnected,
      'chats-list': eventOptions.onChats,
      'presence-update': eventOptions.onPresenceUpdate,
    };

    // Register handlers
    Object.entries(handlers).forEach(([event, handler]) => {
      if (handler) {
        socketService.on(event, handler);
      }
    });

    // Only auto-request QR if explicitly enabled (for QR scan page)
    if (autoRequestQR) {
      const qrTimeout = setTimeout(() => {
        if (socketService.connected) {
          requestQR();
        }
      }, 1000);

      return () => {
        clearTimeout(qrTimeout);
        // Remove specific event listeners
        Object.entries(handlers).forEach(([event, handler]) => {
          if (handler) {
            socketService.off(event, handler);
          }
        });
      };
    }

    return () => {
      // Remove specific event listeners
      Object.entries(handlers).forEach(([event, handler]) => {
        if (handler) {
          socketService.off(event, handler);
        }
      });
    };
  }, [clientId, autoRequestQR, requestQR]); // Remove eventOptions from deps to prevent re-renders

  return {
    socket: socketService.getInstance(clientId),
    joinClientRoom,
    requestQR,
    reloadQR,
    isConnected: socketService.connected
  };
};