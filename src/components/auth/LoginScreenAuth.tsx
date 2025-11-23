import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Mail, Lock, ArrowRight, CheckCircle, Loader2, Users } from 'lucide-react';
import { authService } from '@/services/authService';
import { getClientIdByRole } from '@/utils/roleUtils';

interface LoginScreenAuthProps {
  onLogin: (token: string, user: any) => void;
  onSwitchToSignup: () => void;
  onForgotPassword: () => void;
  onSwitchToAgentLogin?: () => void;
}

export const LoginScreenAuth = ({ onLogin, onSwitchToSignup, onForgotPassword, onSwitchToAgentLogin }: LoginScreenAuthProps) => {
  const [formData, setFormData] = useState({
    identifier: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.identifier.trim()) {
      newErrors.identifier = 'Email or phone is required';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const response = await authService.login(formData.identifier, formData.password);

      

      if (response.status === 200 && response.data.ok && response.data.token) {
        // Store JWT and user data
        localStorage.setItem('jwt', response.data.token);
        if (response.data.user) {
          localStorage.setItem('user', JSON.stringify(response.data.user));
          localStorage.setItem('user_id', response.data.user._id || '1');
          localStorage.setItem('user_name', response.data.user.name || '');
          
          // Fetch and store API key using role-based clientId
          try {
            const clientId = getClientIdByRole(response.data.user);
            
            const apiKeyResponse = await authService.fetchApiKey(clientId);
            
            if (apiKeyResponse.status === 200 && apiKeyResponse.data.ok && apiKeyResponse.data.apiKey) {
              localStorage.setItem('apiKey', apiKeyResponse.data.apiKey);
            } else {
              
            }
          } catch (error) {
            
          }
        }
        
        // Show success state
        setIsLoading(false);
        setIsRedirecting(true);
        
        // Add a small delay to show the success message before redirecting
        setTimeout(() => {
          onLogin(response.data.token, response.data.user);
        }, 1500);
      } else {
        setErrors({ general: response.data.error || 'Login failed' });
        setIsLoading(false);
      }
    } catch (error) {
      setErrors({ general: 'Network error occurred' });
      setIsLoading(false);
    }
  };

  // Show redirect screen
  if (isRedirecting) {
    return (
      <div className="min-h-screen gradient-landing-auth flex items-center justify-center p-4">
        <Card className="w-full max-w-md animate-slide-up">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-green-600">Login Successful!</h3>
                <p className="text-muted-foreground">Redirecting to your dashboard...</p>
              </div>
              <div className="flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-landing-auth flex items-center justify-center p-4">
      <Card className="w-full max-w-md animate-slide-up">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gradient-landing">
            Welcome Back
          </CardTitle>
          <p className="text-muted-foreground">
            Sign in to your WhatsApp Business Manager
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
              <Label htmlFor="identifier">Email or Phone</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="identifier"
                  type="text"
                  placeholder="you@example.com or 0300xxxxxxx"
                  value={formData.identifier}
                  onChange={(e) => handleInputChange('identifier', e.target.value)}
                  className={`pl-10 ${errors.identifier ? 'border-destructive' : ''}`}
                  required
                  disabled={isLoading}
                />
              </div>
              {errors.identifier && (
                <p className="text-xs text-destructive">{errors.identifier}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Your password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className={`pl-10 pr-10 ${errors.password ? 'border-destructive' : ''}`}
                  required
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-sm">
                <input type="checkbox" className="rounded" disabled={isLoading} />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-sm text-primary hover:underline"
                disabled={isLoading}
              >
                Forgot password?
              </button>
            </div>

            <Button 
              type="submit" 
              className="w-full btn-gradient-landing"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {/* Agent Login Option */}
          {onSwitchToAgentLogin && (
            <div className="mt-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={onSwitchToAgentLogin}
                disabled={isLoading}
              >
                <Users className="mr-2 h-4 w-4" />
                Login as Agent
              </Button>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <button
                onClick={onSwitchToSignup}
                className="text-primary hover:underline font-medium"
                disabled={isLoading}
              >
                Create account
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
