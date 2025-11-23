import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, ArrowRight, LogOut, Loader2 } from 'lucide-react';
import { billingService } from '@/services/billingService';
import { authService } from '@/services/authService';
import { checkUserSubscriptionStatus } from '@/utils/subscriptionUtils';

interface Plan {
  name: string;
  code: string;
  price: number;
  months: number;
  features: string[];
  messageLimit?: number;
  currency: string;
}

const PlansPage = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingSubscription, setCheckingSubscription] = useState(true);
  const [error, setError] = useState('');

  const userId = localStorage.getItem('user_id') || 'default';

  useEffect(() => {
    checkExistingSubscription();
  }, []);

  const checkExistingSubscription = async () => {
    try {
      setCheckingSubscription(true);
      
      const subscriptionStatus = await checkUserSubscriptionStatus(userId);
      
      if (subscriptionStatus.hasSubscription) {
        navigate('/dashboard');
        return;
      }
      
      await loadPlans();
    } catch (error) {
      await loadPlans();
    } finally {
      setCheckingSubscription(false);
    }
  };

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
        setError(response.data.error || 'Failed to load plans');
      }
    } catch (error) {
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
      window.location.href = '/login';
    }
  };

  const getPlanColor = (index: number) => {
    const colors = ['border-blue-200', 'border-primary', 'border-purple-200'];
    return colors[index % colors.length];
  };

  const formatPrice = (price: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  if (checkingSubscription) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p>Checking your subscription status...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p>Loading plans...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && plans.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={loadPlans}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Choose Your Plan</h1>
            <p className="text-muted-foreground text-lg">
              Select the perfect plan for your WhatsApp business needs
            </p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-md">
            <p className="text-destructive">{error}</p>
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {plans.map((plan, index) => {
            const isRecommended = index === 1; // Middle plan is recommended
            const monthlyPrice = plan.months > 1 ? plan.price / plan.months : plan.price;
            
            return (
              <Card 
                key={plan.code} 
                className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${
                  isRecommended ? 'ring-2 ring-primary border-primary' : getPlanColor(index)
                }`}
              >
                {isRecommended && (
                  <div className="absolute top-0 left-0 right-0 bg-primary text-primary-foreground text-center py-2 text-sm font-semibold">
                    Most Popular
                  </div>
                )}
                
                <CardHeader className={isRecommended ? 'pt-12' : 'pt-6'}>
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <div className="space-y-1">
                    <div className="text-3xl font-bold">
                      {formatPrice(plan.price, plan.currency)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {plan.months > 1 ? (
                        <>
                          {formatPrice(monthlyPrice, plan.currency)}/month
                          <br />
                          Billed every {plan.months} months
                        </>
                      ) : (
                        'Billed monthly'
                      )}
                    </div>
                    {plan.messageLimit && (
                      <div className="text-sm text-muted-foreground">
                        {plan.messageLimit.toLocaleString()} messages/month
                      </div>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start gap-3">
                        <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button
                    onClick={() => handleSelectPlan(plan.code)}
                    className="w-full"
                    variant={isRecommended ? "default" : "outline"}
                  >
                    Choose {plan.name}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Can I change my plan later?</h4>
              <p className="text-muted-foreground text-sm">
                Yes, you can upgrade or downgrade your plan at any time from your dashboard.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">What happens if I exceed my message limit?</h4>
              <p className="text-muted-foreground text-sm">
                Your service will continue to work, but additional messages may incur extra charges.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Is there a free trial?</h4>
              <p className="text-muted-foreground text-sm">
                We offer a 14-day free trial for all new users. No credit card required.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PlansPage;