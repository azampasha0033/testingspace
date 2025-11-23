
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Phone, ArrowRight, RefreshCw } from 'lucide-react';
import { authService } from '@/services/authService';
import { billingService } from '@/services/billingService';

interface VerifyOTPScreenProps {
  onVerified: (token: string, user: any) => void;
  onBack: () => void;
  initialPhone?: string;
}

export const VerifyOTPScreen = ({ onVerified, onBack, initialPhone }: VerifyOTPScreenProps) => {
  const [formData, setFormData] = useState({
    phone: initialPhone || localStorage.getItem('pendingPhone') || '',
    code: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.code.trim()) {
      newErrors.code = 'OTP code is required';
    } else if (formData.code.length !== 6) {
      newErrors.code = 'OTP code must be 6 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const registerClient = async (user: any) => {
    try {
      const clientId = user._id || user.id || '1';
      const userName = user.name || 'User';
      
      const registerPayload = {
        clientId: clientId,
        name: userName,
        plan: 'free',
        siteUrl: window.location.hostname,
        user_id: clientId
      };
      
      const response = await billingService.registerClient(registerPayload);
      
      // Save API key to session storage if provided
      if (response?.data && (response.data as any)?.apiKey) {
        sessionStorage.setItem('api_key', (response.data as any).apiKey);
        console.log('API key saved to session storage');
      }
    } catch (error) {
      // Silent error handling - don't block user flow if registration fails
      console.warn('Client registration failed:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const response = await authService.verifyPhone(formData.phone, formData.code);

      if (response.status === 200 && response.data.ok && response.data.token) {
        // Store JWT and user data
        localStorage.setItem('jwt', response.data.token);
        if (response.data.user) {
          localStorage.setItem('user', JSON.stringify(response.data.user));
          localStorage.setItem('user_id', response.data.user._id || '1');
          localStorage.setItem('user_name', response.data.user.name || '');
          
          // Register client with the billing service
          await registerClient(response.data.user);
        }
        
        // Clean up pending data
        localStorage.removeItem('pendingPhone');
        localStorage.removeItem('pendingClientId');
        
        onVerified(response.data.token, response.data.user);
      } else {
        setErrors({ general: response.data.error || 'Verification failed' });
      }
    } catch (error) {
      setErrors({ general: 'Network error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;

    setIsResending(true);
    setErrors({});

    try {
      const response = await authService.resendOTP(formData.phone);

      if (response.status === 200 && response.data.ok) {
        setResendTimer(60); // 60 seconds cooldown
      } else {
        setErrors({ general: response.data.error || 'Failed to resend OTP' });
      }
    } catch (error) {
      setErrors({ general: 'Network error occurred' });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center p-4">
      <Card className="w-full max-w-md animate-slide-up">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Verify Phone
          </CardTitle>
          <p className="text-muted-foreground">
            Enter the WhatsApp OTP code
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.general && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive">{errors.general}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  className="pl-10 bg-muted cursor-not-allowed"
                  disabled
                  readOnly
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Phone number cannot be changed. Go back to use a different number.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="code">OTP Code</Label>
              <Input
                id="code"
                type="text"
                placeholder="123456"
                value={formData.code}
                onChange={(e) => handleInputChange('code', e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`text-center text-xl tracking-widest ${errors.code ? 'border-destructive' : ''}`}
                maxLength={6}
                inputMode="numeric"
                pattern="\d{6}"
                required
              />
              {errors.code && (
                <p className="text-xs text-destructive">{errors.code}</p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full gradient-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Verifying...' : 'Verify'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6 space-y-3">
            <div className="text-center">
              {resendTimer > 0 ? (
                <p className="text-sm text-muted-foreground">
                  Resend OTP in {resendTimer} seconds
                </p>
              ) : (
                <Button
                  variant="outline"
                  onClick={handleResendOTP}
                  disabled={isResending}
                  className="w-full"
                >
                  {isResending ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Resending...
                    </>
                  ) : (
                    'Resend OTP'
                  )}
                </Button>
              )}
            </div>

            <div className="text-center">
              <button
                onClick={onBack}
                className="text-sm text-primary hover:underline"
              >
                Back to signup
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
