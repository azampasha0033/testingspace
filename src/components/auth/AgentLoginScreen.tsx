
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Mail, Lock, ArrowRight, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { API_CONFIG } from '@/config/api';
import { authService } from '@/services/authService';

interface AgentLoginScreenProps {
  onLogin: (token: string, agent: any) => void;
  onBackToUserLogin: () => void;
}

export const AgentLoginScreen = ({ onLogin, onBackToUserLogin }: AgentLoginScreenProps) => {
  const [formData, setFormData] = useState({
    email: '',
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

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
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
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/agents/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();

      if (response.ok && (data.success || data.ok)) {
        const agent = data.agent || data.user;
        
        // Add role to agent data to identify as agent
        const agentWithRole = { ...agent, role: 'agent' };
        
        // Store agent data with all necessary information
        localStorage.setItem('jwt', data.token || 'agent-token');
        localStorage.setItem('user', JSON.stringify(agentWithRole));
        localStorage.setItem('user_id', agent._id || agent.id);
        localStorage.setItem('user_name', agent.name || '');
        localStorage.setItem('loginType', 'agent');
        
        // Store agent-specific data
        localStorage.setItem('agent_id', agent._id || agent.id);
        localStorage.setItem('permissions', JSON.stringify(agent.permissions || {}));
        localStorage.setItem('clientId', agent.clientId || '');


        // Store clientId for subscription checks
        localStorage.setItem('currentClientId', agent.clientId || '');

        // Fetch and store API key using clientId (same as regular users)
        try {
          const clientId = agent.clientId;
          if (clientId) {
            const apiKeyResponse = await authService.fetchApiKey(clientId);
            
            if (apiKeyResponse.status === 200 && apiKeyResponse.data.ok && apiKeyResponse.data.apiKey) {
              localStorage.setItem('apiKey', apiKeyResponse.data.apiKey);
            } else {
              console.warn('Failed to fetch API key for agent:', apiKeyResponse.data.error || 'Unknown error');
            }
          }
        } catch (error) {
          console.error('Error fetching API key for agent:', error);
        }
        
        // Show success state
        setIsLoading(false);
        setIsRedirecting(true);
        
        // Add a small delay to show the success message before redirecting
        setTimeout(() => {
          onLogin(data.token || 'agent-token', agentWithRole);
        }, 1500);
      } else {
        // Check for specific validation errors
        let errorMessage = data.message || data.error || 'Agent login failed';
        
        // Handle status validation errors specifically
        if (errorMessage.includes('status') || errorMessage.includes('not a valid enum') || errorMessage.includes('delete')) {
          errorMessage = 'This agent account does not exist or has been deleted. Please contact your administrator.';
        } else if (errorMessage.includes('validation failed')) {
          errorMessage = 'Agent account not found. Please check your credentials or contact your administrator.';
        }
        
        setErrors({ general: errorMessage });
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Agent login error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
      
      // Handle specific validation errors from network errors
      if (errorMessage.includes('status') || errorMessage.includes('validation failed') || errorMessage.includes('delete')) {
        setErrors({ general: 'This agent account does not exist or has been deleted. Please contact your administrator.' });
      } else {
        setErrors({ general: 'Network error occurred. Please try again.' });
      }
      setIsLoading(false);
    }
  };

  // Show redirect screen
  if (isRedirecting) {
    return (
      <div className="min-h-screen bg-gradient-landing-auth flex items-center justify-center p-4">
        <Card className="w-full max-w-md animate-slide-up">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-green-600">Agent Login Successful!</h3>
                <p className="text-muted-foreground">Redirecting to your dashboard...</p>
              </div>
              <div className="flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-landing-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-landing-auth flex items-center justify-center p-4">
      <Card className="w-full max-w-md animate-slide-up">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-landing bg-clip-text text-transparent">
            Agent Login
          </CardTitle>
          <p className="text-muted-foreground">
            Sign in as an agent to access your dashboard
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
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="agent@example.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`pl-10 ${errors.email ? 'border-destructive' : ''}`}
                  required
                  disabled={isLoading}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email}</p>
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
                  Sign In as Agent
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={onBackToUserLogin}
              className="text-sm text-landing-primary hover:underline font-medium flex items-center justify-center gap-2"
              disabled={isLoading}
            >
              <ArrowLeft className="w-4 h-4" />
              Back to User Login
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
