import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, Smartphone, Wifi, WifiOff, LogOut, CheckCircle, Zap, Clock } from 'lucide-react';
import { API_CONFIG } from '@/config/api';
import { useClientSocket } from '@/hooks/useClientSocket';
import { authService } from '@/services/authService';
import { getClientIdByRole } from '@/utils/roleUtils';

const QRScanPage = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState<string>('Initializing WhatsApp connection...');
  const [clientId, setClientId] = useState<string>('');
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);
  const [qrTimestamp, setQrTimestamp] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isFirstQR, setIsFirstQR] = useState(true);
  const qrTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const hasRequestedQR = useRef(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
      // Navigation is handled by authService.logout() with hard redirect
    } catch (error) {
      console.error('Error during logout:', error);
      window.location.href = '/login';
    }
  };

  // Get clientId from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    let currentClientId = '';
    
    if (storedUser) {
      const user = JSON.parse(storedUser);
      currentClientId = getClientIdByRole(user);
    }
    
    if (!currentClientId) {
      currentClientId = 'temp_' + Math.random().toString(36).substr(2, 9);
    }
    
    
    setClientId(currentClientId);
  }, []);

  // Use the socket hook
  const { connected, status, qr, requestQR, sendMessage } = useClientSocket(clientId);

  // Quick status check and immediate QR generation
  useEffect(() => {
    const initializeQRProcess = async () => {
      if (!clientId) return;
      
      try {
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        
        const response = await fetch(`${API_CONFIG.CHAT_BASE_URL}/status/${clientId}`, {
          headers: API_CONFIG.COMMON_HEADERS,
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          if (data.sessions && data.sessions.some((session: any) => session.ready)) {
            setMessage('WhatsApp already connected! Redirecting...');
            setTimeout(() => navigate('/dashboard'), 500);
            return;
          }
        }
      } catch (error) {
        
      }
      
      // Always proceed to generate QR code
      setIsCheckingStatus(false);
      setMessage('Generating your QR code...');
      setIsGeneratingQR(true);
      
      // Start QR generation immediately
      setTimeout(() => {
        generateQRCode();
      }, 500);
    };

    if (clientId) {
      initializeQRProcess();
    }
  }, [clientId, navigate]);

  // Handle QR code updates and start auto-refresh timer
  useEffect(() => {
    if (qr) {
      setMessage('Scan with your WhatsApp mobile app');
      setIsCheckingStatus(false);
      setIsGeneratingQR(false);
      setQrTimestamp(Date.now());
      hasRequestedQR.current = true;
      
      // Clear any existing timers
      if (qrTimerRef.current) clearTimeout(qrTimerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
      
      // Only start countdown for subsequent QR codes (not the first one)
      if (!isFirstQR) {
        // Start 180-second countdown for subsequent QRs
        setTimeRemaining(180);
        countdownRef.current = setInterval(() => {
          setTimeRemaining(prev => {
            if (prev === null || prev <= 1) {
              return null;
            }
            return prev - 1;
          });
        }, 1000);
        
        // Auto-refresh QR after 180 seconds
        qrTimerRef.current = setTimeout(() => {
          
          handleRefresh();
        }, 180000);
      } else {
        // Mark that we've shown the first QR
        setIsFirstQR(false);
        setTimeRemaining(null);
      }
    }
  }, [qr, isFirstQR]);

  // Handle status changes
  useEffect(() => {
    
    
    if (status === 'ready') {
      
      setMessage('Connection successful!');
      setTimeout(() => navigate('/dashboard'), 1000);
    } else if (status === 'qr' && !qr) {
      setMessage('Loading QR code...');
    }
  }, [status, qr, navigate]);

  // Socket-based QR request as backup
  useEffect(() => {
    if (connected && clientId && !qr && !hasRequestedQR.current && !isGeneratingQR) {
      
      hasRequestedQR.current = true;
      setTimeout(() => requestQR(), 1000);
    }
  }, [connected, clientId, qr, requestQR, isGeneratingQR]);

  // API fallback for QR generation
  const generateQRCode = useCallback(async () => {
    if (!clientId || isGeneratingQR) return;
    
    setIsGeneratingQR(true);
    setMessage('Generating secure QR code...');
    
    try {
      const response = await fetch(`${API_CONFIG.CHAT_BASE_URL}/qr/${clientId}`, {
        headers: API_CONFIG.COMMON_HEADERS
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.status === 'ready' || data.qr) {
          // QR will be handled by socket listener
          setIsGeneratingQR(false);
        } else if (data.status === 'pending') {
          // Keep showing loading state, socket will emit QR when ready
          setMessage('Waiting for QR code...');
        }
      }
    } catch (error) {
      console.error('❌ API QR request error:', error);
      setIsGeneratingQR(false);
      setMessage('Failed to generate QR code');
    }
  }, [clientId]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (qrTimerRef.current) clearTimeout(qrTimerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  const handleRefresh = useCallback(() => {
    
    setMessage('Refreshing connection...');
    setIsGeneratingQR(true);
    hasRequestedQR.current = false;
    setIsFirstQR(false); // Subsequent refreshes are not first QR
    
    // Clear existing timers
    if (qrTimerRef.current) clearTimeout(qrTimerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    setTimeRemaining(null);
    
    if (connected && clientId) {
      sendMessage('reload-qr', clientId);
      setTimeout(() => {
        requestQR();
        hasRequestedQR.current = true;
      }, 500);
    } else {
      generateQRCode();
    }
  }, [connected, clientId, sendMessage, requestQR, generateQRCode]);

  // Show loading while checking initial status
  if (isCheckingStatus) {
    return (
      <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center p-4">
        <div className="w-full max-w-lg mx-auto">
          <Card className="backdrop-blur-sm bg-card/80 border-0 shadow-2xl animate-slide-up">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <Smartphone className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                WhatsApp Business
              </CardTitle>
              <p className="text-muted-foreground text-sm">
                Setting up your business connection
              </p>
            </CardHeader>
            <CardContent className="text-center space-y-6 pb-8">
              <div className="flex justify-center">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-primary/20 rounded-full animate-spin border-t-primary"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="h-6 w-6 text-primary animate-pulse" />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-lg font-semibold">Setting up WhatsApp connection</p>
                <p className="text-sm text-muted-foreground">Preparing your QR code...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center p-4">
      <div className="w-full max-w-lg mx-auto">
        <Card className="backdrop-blur-sm bg-card/90 border-0 shadow-2xl animate-scale-in">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <div className="p-4 rounded-full bg-primary/10 relative">
                <Smartphone className="h-8 w-8 text-primary" />
                {connected && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-card">
                    <div className="w-full h-full bg-success rounded-full animate-pulse"></div>
                  </div>
                )}
              </div>
            </div>
            
            <CardTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              WhatsApp Business
            </CardTitle>
            
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge variant={connected ? "default" : "secondary"} className="text-xs">
                {connected ? (
                  <>
                    <Wifi className="h-3 w-3 mr-1" />
                    Connected
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3 mr-1" />
                    Connecting...
                  </>
                )}
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6 pb-8">
            <div className="text-center">
              <p className="text-lg font-medium text-foreground mb-2">{message}</p>
              
              {status === 'ready' && (
                <div className="flex items-center justify-center gap-2 text-success">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-semibold">Successfully Connected!</span>
                </div>
              )}
            </div>
            
            {qr ? (
              <div className="space-y-6 animate-fade-in">
                {/* QR Code Display */}
                <div className="relative">
                  <div className="bg-white p-6 rounded-2xl shadow-inner border-2 border-primary/10">
                    <div className="relative group">
                      <img 
                        src={qr} 
                        alt="WhatsApp QR Code" 
                        className="w-full h-auto max-w-[280px] mx-auto rounded-lg transition-transform group-hover:scale-105"
                        onLoad={() => {}}
                        onError={() => setMessage('Failed to load QR code. Please refresh.')}
                      />
                      {/* Decorative corners */}
                      <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-primary rounded-tl-lg"></div>
                      <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-primary rounded-tr-lg"></div>
                      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-primary rounded-bl-lg"></div>
                      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-primary rounded-br-lg"></div>
                    </div>
                  </div>
                </div>
                
                {/* Instructions */}
                <div className="bg-accent/5 rounded-xl p-4 border border-accent/10">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-primary" />
                    Quick Setup Steps
                  </h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center font-semibold mt-0.5">1</div>
                      <p>Open <strong>WhatsApp</strong> on your phone</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center font-semibold mt-0.5">2</div>
                      <p>Go to <strong>Settings</strong> → <strong>Linked Devices</strong></p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center font-semibold mt-0.5">3</div>
                      <p>Tap <strong>"Link a Device"</strong></p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center font-semibold mt-0.5">4</div>
                      <p>Scan this QR code with your camera</p>
                    </div>
                  </div>
                  
                  {timeRemaining && !isFirstQR && (
                    <div className="mt-3 pt-3 border-t border-accent/10">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>QR code expires in {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}</span>
                      </div>
                    </div>
                  )}
                </div>
                
                <Button 
                  onClick={handleRefresh}
                  variant="outline"
                  className="w-full h-12 border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all duration-200"
                  disabled={isGeneratingQR}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isGeneratingQR ? 'animate-spin' : ''}`} />
                  {isGeneratingQR ? 'Generating...' : 'Generate New QR Code'}
                </Button>
              </div>
            ) : message.includes('Generating') || message.includes('Loading') || isGeneratingQR ? (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-primary/20 rounded-full animate-spin border-t-primary"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="h-8 w-8 text-primary" />
                    </div>
                  </div>
                </div>
                
                <div className="bg-muted/50 rounded-xl p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-3">
                    Generating your secure WhatsApp QR code...
                  </p>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full animate-pulse transition-all duration-1000" style={{ width: isGeneratingQR ? '75%' : '30%' }}></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-primary/20 rounded-full animate-spin border-t-primary"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="h-8 w-8 text-primary" />
                    </div>
                  </div>
                </div>
                
                <div className="bg-muted/50 rounded-xl p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-3">
                    Setting up your WhatsApp connection...
                  </p>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full animate-pulse transition-all duration-1000" style={{ width: '60%' }}></div>
                  </div>
                </div>
                
                <Button 
                  onClick={generateQRCode}
                  variant="outline"
                  className="w-full h-12 border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all duration-200"
                  disabled={!clientId || isGeneratingQR}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isGeneratingQR ? 'animate-spin' : ''}`} />
                  {isGeneratingQR ? 'Setting up...' : 'Continue Setup'}
                </Button>
              </div>
            )}

            {/* Logout Button */}
            <div className="pt-4 border-t border-border/50">
              <Button 
                variant="ghost" 
                onClick={handleLogout} 
                className="w-full h-11 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};


export default QRScanPage;