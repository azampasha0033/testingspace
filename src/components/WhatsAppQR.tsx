import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { API_CONFIG } from '@/config/api';
import { CheckCircle, AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WhatsAppQRProps {
  clientId: string;
  onConnected?: () => void;
}

type ConnectionStatus = 'connecting' | 'qr' | 'ready' | 'disconnected' | 'qr_expired';

export const WhatsAppQR = ({ clientId, onConnected }: WhatsAppQRProps) => {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [disconnectReason, setDisconnectReason] = useState<string>('');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!clientId) return;

    // Initialize Socket.IO connection
    const socket = io(API_CONFIG.CHAT_BASE_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    // Join client room
    socket.on('connect', () => {
      console.log('✅ Socket connected');
      socket.emit('join-client-room', clientId);
      socket.emit('request-qr', clientId);
    });

    // Listen for QR code event
    socket.on('qr', (qrData: any) => {
      console.log('📸 QR code received');
      const qrString = typeof qrData === 'string' ? qrData : qrData?.qr;
      if (qrString) {
        setQrCode(qrString);
        setStatus('qr');
      }
    });

    // Listen for ready event
    socket.on('ready', () => {
      console.log('✅ WhatsApp connected');
      setStatus('ready');
      setQrCode(null);
      onConnected?.();
    });

    // Listen for disconnected event
    socket.on('disconnected', (reason: string) => {
      console.log('⚠️ WhatsApp disconnected:', reason);
      setStatus('disconnected');
      setDisconnectReason(reason || 'Connection lost');
      setQrCode(null);
    });

    // Listen for QR expired event
    socket.on('qr_expired', () => {
      console.log('⚠️ QR code expired');
      setStatus('qr_expired');
      setQrCode(null);
      // Auto-request new QR
      setTimeout(() => {
        socket.emit('request-qr', clientId);
      }, 1000);
    });

    // Listen for session status
    socket.on('session-status', (data: any) => {
      const sessionStatus = Array.isArray(data) ? data[0]?.status : data?.status;
      if (sessionStatus === 'ready') {
        setStatus('ready');
        setQrCode(null);
        onConnected?.();
      }
    });

    // Cleanup on unmount
    return () => {
      console.log('🔌 Cleaning up socket connection');
      socket.off('connect');
      socket.off('qr');
      socket.off('ready');
      socket.off('disconnected');
      socket.off('qr_expired');
      socket.off('session-status');
      socket.disconnect();
    };
  }, [clientId, onConnected]);

  const handleRetry = () => {
    if (socketRef.current) {
      setStatus('connecting');
      socketRef.current.emit('request-qr', clientId);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
      {/* Status: Connecting/Waiting */}
      {status === 'connecting' && (
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 text-muted-foreground animate-spin" />
          <p className="text-lg text-muted-foreground">⏳ Waiting for QR code...</p>
        </div>
      )}

      {/* Status: QR Code */}
      {status === 'qr' && qrCode && (
        <div className="flex flex-col items-center space-y-4">
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <img 
              src={qrCode} 
              alt="WhatsApp QR Code" 
              className="w-[250px] h-[250px] object-contain"
            />
          </div>
          <p className="text-lg font-medium text-foreground">📸 Scan this QR with WhatsApp</p>
          <p className="text-sm text-muted-foreground text-center max-w-md">
            Open WhatsApp on your phone → Settings → Linked Devices → Link a Device
          </p>
          <Button 
            onClick={handleRetry} 
            variant="outline"
            className="mt-4"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Generate New QR
          </Button>
        </div>
      )}

      {/* Status: Ready/Connected */}
      {status === 'ready' && (
        <div className="flex flex-col items-center space-y-4">
          <div className="p-4 rounded-full bg-success/10">
            <CheckCircle className="h-16 w-16 text-success" />
          </div>
          <p className="text-xl font-semibold text-success">✅ Connected Successfully!</p>
          <p className="text-sm text-muted-foreground">Your WhatsApp is now linked</p>
        </div>
      )}

      {/* Status: Disconnected */}
      {status === 'disconnected' && (
        <div className="flex flex-col items-center space-y-4">
          <div className="p-4 rounded-full bg-destructive/10">
            <AlertTriangle className="h-16 w-16 text-destructive" />
          </div>
          <p className="text-xl font-semibold text-destructive">⚠️ Disconnected</p>
          <p className="text-sm text-muted-foreground">{disconnectReason}</p>
          <Button onClick={handleRetry} variant="default" className="mt-4">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry Connection
          </Button>
        </div>
      )}

      {/* Status: QR Expired */}
      {status === 'qr_expired' && (
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 text-warning animate-spin" />
          <p className="text-lg font-medium text-warning">⚠️ QR Expired, generating new one...</p>
        </div>
      )}
    </div>
  );
};
