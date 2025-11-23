
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Smartphone, RefreshCw } from 'lucide-react';

interface SessionExpiredErrorProps {
  onRetry?: () => void;
}

const SessionExpiredError: React.FC<SessionExpiredErrorProps> = ({ onRetry }) => {
  const navigate = useNavigate();

  const handleReconnect = () => {
    navigate('/qr-scan');
  };

  return (
    <div className="flex items-center justify-center min-h-[400px] p-4">
      <Card className="w-full max-w-md shadow-lg border-destructive/20">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle className="text-xl font-semibold text-destructive">
            Session Expired
          </CardTitle>
        </CardHeader>
        
        <CardContent className="text-center space-y-6">
          <div className="space-y-2">
            <p className="text-muted-foreground">
              WhatsApp session has expired. Please reconnect your WhatsApp to continue.
            </p>
            <p className="text-sm text-muted-foreground">
              Please reconnect your WhatsApp to continue using the service.
            </p>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={handleReconnect}
              className="w-full flex items-center gap-2"
              size="lg"
            >
              <Smartphone className="h-4 w-4" />
              Connect WhatsApp
            </Button>
            
            {onRetry && (
              <Button 
                onClick={onRetry}
                variant="outline"
                className="w-full flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Reload
              </Button>
            )}
          </div>

          <div className="pt-2 text-xs text-muted-foreground">
            If you continue to experience issues, please ensure your WhatsApp is properly connected.
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SessionExpiredError;
