
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useOTP } from '@/hooks/useOTP';
import { Phone, Shield } from 'lucide-react';

export const OTPDemo = () => {
  const [clientId, setClientId] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [message, setMessage] = useState('');
  
  const { sendOTP, verifyOTP, isLoading, error, clearError } = useOTP();

  const handleSendOTP = async () => {
    if (!clientId || !phone) {
      setMessage('Please enter both Client ID and Phone number');
      return;
    }

    clearError();
    const result = await sendOTP(clientId, phone);
    
    if (result.success) {
      setMessage(`Success: ${result.message}`);
    } else {
      setMessage(`Error: ${result.error}`);
    }
  };

  const handleVerifyOTP = async () => {
    if (!phone || !otpCode) {
      setMessage('Please enter both Phone number and OTP code');
      return;
    }

    clearError();
    const result = await verifyOTP(phone, otpCode);
    
    if (result.success) {
      setMessage(`Success: ${result.message}`);
    } else {
      setMessage(`Error: ${result.error}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            OTP API Demo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Send OTP Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Send OTP</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="clientId">Client ID</Label>
                <Input
                  id="clientId"
                  placeholder="689d67fc4951ac37864d19de"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    placeholder="923001234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
            <Button 
              onClick={handleSendOTP}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Sending...' : 'Send OTP'}
            </Button>
          </div>

          {/* Verify OTP Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Verify OTP</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="verifyPhone">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="verifyPhone"
                    placeholder="923001234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="otpCode">OTP Code</Label>
                <Input
                  id="otpCode"
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  maxLength={6}
                  className="text-center text-xl tracking-widest"
                />
              </div>
            </div>
            <Button 
              onClick={handleVerifyOTP}
              disabled={isLoading}
              className="w-full"
              variant="secondary"
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </Button>
          </div>

          {/* Response Message */}
          {(message || error) && (
            <div className={`p-3 rounded-md ${
              message.startsWith('Success') 
                ? 'bg-success/10 border border-success/20 text-success' 
                : 'bg-destructive/10 border border-destructive/20 text-destructive'
            }`}>
              <p className="text-sm">{message || error}</p>
            </div>
          )}

          {/* API Documentation */}
          <div className="mt-8 p-4 bg-muted rounded-lg">
            <h4 className="font-semibold mb-2">API Endpoints:</h4>
            <div className="space-y-2 text-sm">
              <div>
                <strong>POST /otp/send</strong>
                <pre className="bg-background p-2 rounded mt-1 text-xs">
{`{
  "clientId": "689d67fc4951ac37864d19de",
  "phone": "923001234567"
}`}
                </pre>
              </div>
              <div>
                <strong>POST /otp/verify</strong>
                <pre className="bg-background p-2 rounded mt-1 text-xs">
{`{
  "phone": "923001234567",
  "code": "123456"
}`}
                </pre>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
