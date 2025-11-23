
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import { authService } from '@/services/authService';

interface ForgotPasswordScreenProps {
  onSuccess: (identifier: string) => void;
  onBack: () => void;
}

export const ForgotPasswordScreen = ({ onSuccess, onBack }: ForgotPasswordScreenProps) => {
  const [identifier, setIdentifier] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!identifier.trim()) {
      newErrors.identifier = 'Email or phone is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');

    try {
      const response = await authService.forgotPassword(identifier);

      if (response.status === 200 && response.data.ok) {
        setSuccessMessage(response.data.message || 'Reset code sent.');
        localStorage.setItem('reset_identifier', identifier);
        
        setTimeout(() => {
          onSuccess(identifier);
        }, 1500);
      } else {
        setErrors({ general: response.data.error || 'Request failed' });
      }
    } catch (error) {
      setErrors({ general: 'Network error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center p-4">
      <Card className="w-full max-w-md animate-slide-up">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Forgot Password
          </CardTitle>
          <p className="text-muted-foreground">
            Reset code will be sent via WhatsApp
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.general && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive">{errors.general}</p>
              </div>
            )}
            
            {successMessage && (
              <div className="p-3 rounded-md bg-success/10 border border-success/20">
                <p className="text-sm text-success">{successMessage}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="identifier">Email or Phone</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="identifier"
                  type="text"
                  placeholder="you@example.com or 0300xxxxxxx"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className={`pl-10 ${errors.identifier ? 'border-destructive' : ''}`}
                  required
                />
              </div>
              {errors.identifier && (
                <p className="text-xs text-destructive">{errors.identifier}</p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full gradient-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Sending...' : 'Send Reset Code'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={onBack}
              className="text-sm text-primary hover:underline font-medium inline-flex items-center"
            >
              <ArrowLeft className="mr-1 h-3 w-3" />
              Back to login
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
