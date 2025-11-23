
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Phone, Shield, Send, CheckCircle } from 'lucide-react';
import { otpAPI } from '@/api/otp';

export const ProxyOTPWorkflow = () => {
  const [step, setStep] = useState<'send' | 'verify'>('send');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');
  
  // Send OTP form data
  const [clientId, setClientId] = useState('');
  const [phone, setPhone] = useState('');
  
  // Verify OTP form data
  const [verifyPhone, setVerifyPhone] = useState('');
  const [code, setCode] = useState('');

  const handleSendOTP = async () => {
    if (!clientId || !phone) {
      setMessage('Please enter both Client ID and Phone number');
      setMessageType('error');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const result = await otpAPI.send(clientId, phone);

      if (result.success) {
        setMessage(`✅ OTP has been sent to your WhatsApp number ${phone}.`);
        setMessageType('success');
        setVerifyPhone(phone);
        setTimeout(() => setStep('verify'), 2000);
      } else {
        setMessage(`⚠️ Error: ${result.error || 'Failed to send OTP'}`);
        setMessageType('error');
      }
    } catch (error) {
      console.error('Send OTP Error:', error);
      setMessage('⚠️ Error: Network error occurred');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!verifyPhone || !code) {
      setMessage('Please enter both Phone number and OTP code');
      setMessageType('error');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const result = await otpAPI.verify(verifyPhone, code);

      if (result.ok === true) {
        setMessage(`✅ OTP verified successfully for ${verifyPhone}.`);
        setMessageType('success');
      } else {
        setMessage('❌ Invalid or expired OTP.');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Verify OTP Error:', error);
      setMessage('❌ Invalid or expired OTP.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const resetWorkflow = () => {
    setStep('send');
    setMessage('');
    setClientId('');
    setPhone('');
    setVerifyPhone('');
    setCode('');
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Secure OTP Workflow
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 'send' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Send className="h-4 w-4" />
                Send OTP
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="clientId">Which WhatsApp session are you using?</Label>
                <Input
                  id="clientId"
                  placeholder="689d67fc4951ac37864d19de"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Enter your phone number (without +)</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    placeholder="923001234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <Button 
                onClick={handleSendOTP}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? 'Sending OTP...' : 'Send OTP'}
              </Button>
            </div>
          )}

          {step === 'verify' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Verify OTP
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="verifyPhone">Enter your phone number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="verifyPhone"
                    placeholder="923001234567"
                    value={verifyPhone}
                    onChange={(e) => setVerifyPhone(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="otpCode">Enter the 6-digit OTP</Label>
                <Input
                  id="otpCode"
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-center text-xl tracking-widest"
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleVerifyOTP}
                  disabled={isLoading}
                  className="flex-1"
                >
                  {isLoading ? 'Verifying...' : 'Verify OTP'}
                </Button>
                <Button 
                  onClick={resetWorkflow}
                  variant="outline"
                  className="flex-1"
                >
                  Start Over
                </Button>
              </div>
            </div>
          )}

          {message && (
            <Alert className={messageType === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
              <AlertDescription className={messageType === 'success' ? 'text-green-800' : 'text-red-800'}>
                {message}
              </AlertDescription>
            </Alert>
          )}

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <h4 className="font-semibold mb-2">API Endpoints for 3rd Party Apps:</h4>
            <div className="space-y-2 text-sm">
              <div>
                <strong>GET {window.location.origin}/api/otp/send</strong>
                <div className="text-xs text-muted-foreground">?clientId=YOUR_CLIENT_ID&phone=PHONE_NUMBER</div>
              </div>
              <div>
                <strong>GET {window.location.origin}/api/otp/verify</strong>
                <div className="text-xs text-muted-foreground">?phone=PHONE_NUMBER&code=OTP_CODE</div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Backend URLs are hidden from clients for security.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
