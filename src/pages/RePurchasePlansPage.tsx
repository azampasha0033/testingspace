import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, ArrowRight, LogOut, Loader2 } from 'lucide-react';
import { billingService } from '@/services/billingService';
import { authService } from '@/services/authService';
import { checkUserSubscriptionStatus } from '@/utils/subscriptionUtils';
import { Layout } from '@/components/Layout';
interface Plan {
  name: string;
  code: string;
  price: number;
  months: number;
  features: string[];
  messageLimit?: number;
}

const PlansPage = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingSubscription, setCheckingSubscription] = useState(true);
  const [error, setError] = useState('');

  const userId = localStorage.getItem('user_id') || 'default';

useEffect(() => {
  loadPlans();
}, []);


 

  const loadPlans = async () => {
    try {
      
      const response = await billingService.listPlans();
      
      
      if (response.status === 200 && response.data.ok) {
        const plansData = response.data.plans || [];
        
        setPlans(plansData);
        
        if (plansData.length === 0) {
          setError('No plans available');
        }
      } else {
        console.error('Failed to load plans:', response);
        setError(response.data.error || 'Failed to load plans');
      }
    } catch (error) {
      console.error('Error loading plans:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = (planCode: string) => {
    // Store return path before navigating to checkout
    const returnPath = localStorage.getItem('returnAfterUpgrade') || '/dashboard';
    localStorage.setItem('returnAfterUpgrade', returnPath);
    
    navigate(`/checkout?planCode=${encodeURIComponent(planCode)}`);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      // Navigation is handled by authService.logout() with hard redirect
    } catch (error) {
      console.error('Error during logout:', error);
      window.location.href = '/login';
    }
  };

  const getPlanColor = (index: number) => {
    const colors = ['border-blue-200', 'border-primary', 'border-purple-200'];
    return colors[index % colors.length];
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dashboard p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Choose Your Plan
            </h1>
            <p className="text-muted-foreground mt-2">
              Select the perfect plan for your WhatsApp automation needs
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-md bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive">{error}</p>
            <button 
              onClick={loadPlans}
              className="text-sm text-primary hover:underline mt-2"
            >
              Try again
            </button>
          </div>
        )}

        {plans.length === 0 && !loading && !error && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No plans available at the moment.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan, index) => (
            <Card 
              key={plan.code} 
              className={`relative ${getPlanColor(index)} ${index === 1 ? 'border-2 scale-105' : ''}`}
            >
              {index === 1 && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}
              
              <CardHeader className="text-center">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <div className="text-3xl font-bold text-primary">
                  ${plan.price}
                  <span className="text-base font-normal text-muted-foreground">
                    /{plan.months} month{plan.months > 1 ? 's' : ''}
                  </span>
                </div>
                {plan.messageLimit && (
                  <p className="text-muted-foreground">
                    {plan.messageLimit === -1 ? 'Unlimited' : plan.messageLimit.toLocaleString()} messages
                  </p>
                )}
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-success flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  onClick={() => handleSelectPlan(plan.code)}
                  className={`w-full ${index === 1 ? 'gradient-primary' : ''}`}
                  variant={index === 1 ? 'default' : 'outline'}
                >
                  Select Plan
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            All plans include 24/7 support and easy cancellation
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlansPage;
