import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Check, RefreshCw, Clock, AlertTriangle } from 'lucide-react';
import { billingService } from '@/services/billingService';
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus';
import { usePlans } from '@/hooks/usePlans';
import { toast } from '@/hooks/use-toast';

const ReactivationPage = () => {
  const navigate = useNavigate();
  const subscriptionStatus = useSubscriptionStatus();
  const { plans, loading: plansLoading } = usePlans();
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  // Get the user's previous plan for easy reactivation  
  const previousPlan = subscriptionStatus.activeSubscription?.plan;
  const availablePlans = plans.filter(plan => plan.status === 'public' || !plan.status);

  useEffect(() => {
    // Auto-select the previous plan if available, otherwise select the first plan
    if (previousPlan && availablePlans.length > 0) {
      const samePlan = availablePlans.find(plan => plan.code === previousPlan.code);
      if (samePlan) {
        setSelectedPlan(samePlan.code);
      } else {
        // If previous plan is not available, select a similar one
        const similarPlan = availablePlans.find(plan => 
          plan.messageLimit === previousPlan.messageLimit
        ) || availablePlans[0];
        setSelectedPlan(similarPlan.code);
      }
    } else if (availablePlans.length > 0) {
      setSelectedPlan(availablePlans[0].code);
    }
  }, [availablePlans, previousPlan]);

  const handleReactivate = async () => {
    if (!selectedPlan) return;
    
    setProcessing(true);
    
    // Store return path
    const returnPath = localStorage.getItem('returnAfterUpgrade') || '/dashboard';
    localStorage.setItem('returnAfterUpgrade', returnPath);
    
    // Navigate to checkout
    navigate(`/checkout?planCode=${encodeURIComponent(selectedPlan)}`);
  };

  const handleGoBack = () => {
    const returnPath = localStorage.getItem('returnAfterUpgrade') || '/dashboard';
    navigate(returnPath);
  };

  if (plansLoading || subscriptionStatus.loading) {
    return (
      <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading reactivation options...</p>
        </div>
      </div>
    );
  }

  const isExpired = subscriptionStatus.activeSubscription ? 
    new Date(subscriptionStatus.activeSubscription.expiresAt) <= new Date() : false;
  const isInactive = subscriptionStatus.activeSubscription ? 
    subscriptionStatus.activeSubscription.status !== 'active' : false;

  return (
    <div className="min-h-screen bg-gradient-dashboard p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button 
            onClick={handleGoBack} 
            variant="outline" 
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 rounded-full bg-destructive/10">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Reactivate Your Subscription
            </h1>
            <p className="text-muted-foreground mt-2">
              {isExpired ? 'Your subscription has expired' : 'Your subscription is inactive'}. 
              Reactivate to continue using all features.
            </p>
          </div>
        </div>

        {/* Current Status */}
        {subscriptionStatus.activeSubscription && (
          <Card className="mb-8 border-destructive/20 bg-destructive/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <Clock className="h-5 w-5" />
                Subscription Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Current Plan</span>
                  <Badge variant="outline" className="border-destructive text-destructive">
                    {subscriptionStatus.activeSubscription.plan.name} - {subscriptionStatus.activeSubscription.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Expired On</span>
                  <span className="text-sm font-medium">
                    {new Date(subscriptionStatus.activeSubscription.expiresAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="p-3 bg-destructive/10 rounded-lg">
                  <p className="text-sm text-destructive">
                    <strong>Limited Access:</strong> Some features may be restricted until you reactivate your subscription.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Reactivation Options */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4">Choose Your Plan</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availablePlans.map((plan) => {
              const isSelected = selectedPlan === plan.code;
              const isPreviousPlan = previousPlan?.code === plan.code;
              
              return (
                <Card 
                  key={plan.code}
                  className={`relative cursor-pointer transition-all ${
                    isSelected ? 'border-primary ring-2 ring-primary/20' : 'hover:border-primary/50'
                  } ${isPreviousPlan ? 'border-2 border-success' : ''}`}
                  onClick={() => setSelectedPlan(plan.code)}
                >
                  {isPreviousPlan && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-success text-success-foreground px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                        <RefreshCw className="h-3 w-3" />
                        Your Previous Plan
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
                    <p className="text-muted-foreground">
                      {plan.messageLimit === -1 ? 'Unlimited' : plan.messageLimit.toLocaleString()} messages/month
                    </p>
                  </CardHeader>
                  
                  <CardContent>
                    <ul className="space-y-2 mb-4">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <Check className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    
                    {isPreviousPlan && (
                      <div className="text-center p-3 bg-success/10 rounded-lg">
                        <p className="text-sm text-success font-medium">
                          Restore your previous plan
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Reactivation Button */}
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Your subscription will be reactivated immediately. All features will be restored.
              </p>
              
              <Button 
                onClick={handleReactivate}
                disabled={!selectedPlan || processing}
                className="gradient-primary px-8 py-3 text-lg"
                size="lg"
              >
                {processing ? 'Processing...' : 'Reactivate Subscription'}
              </Button>
              
              <p className="text-xs text-muted-foreground">
                By reactivating, you agree to our terms of service. Cancel anytime.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReactivationPage;