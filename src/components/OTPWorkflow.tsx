
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Phone, Shield, Send, CheckCircle } from 'lucide-react';
import { API_CONFIG } from '@/config/api';

export const OTPWorkflow = () => {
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
      const response = await fetch(`${API_CONFIG.BASE_URL}/otp/send`, {
        method: 'POST',
        headers: API_CONFIG.COMMON_HEADERS,
        body: JSON.stringify({
          clientId,
          phone
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`✅ OTP has been sent to your WhatsApp number ${phone}.`);
        setMessageType('success');
        setVerifyPhone(phone); // Pre-fill verify form
        setTimeout(() => setStep('verify'), 2000);
      } else {
        setMessage(`⚠️ Error: ${data.error || 'Failed to send OTP'}`);
        setMessageType('error');
      }
    } catch (error) {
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
      const response = await fetch(`${API_CONFIG.BASE_URL}/otp/verify`, {
        method: 'POST',
        headers: API_CONFIG.COMMON_HEADERS,
        body: JSON.stringify({
          phone: verifyPhone,
          code
        })
      });

      const data = await response.json();

      if (data.ok === true) {
        setMessage(`✅ OTP verified successfully for ${verifyPhone}.`);
        setMessageType('success');
      } else {
        setMessage('❌ Invalid or expired OTP.');
        setMessageType('error');
      }
    } catch (error) {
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
            OTP Workflow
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
        </CardContent>
      </Card>
    </div>
  );
};
