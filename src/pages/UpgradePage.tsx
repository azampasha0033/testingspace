import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Check, Zap, TrendingUp } from 'lucide-react';
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus';
import { usePlans } from '@/hooks/usePlans';
import { toast } from '@/hooks/use-toast';

const UpgradePage = () => {
  const navigate = useNavigate();
  const subscriptionStatus = useSubscriptionStatus();
  const { plans, loading: plansLoading } = usePlans();

  // Filter plans to show only upgrades (higher tier plans)
  const currentPlan = subscriptionStatus.activeSubscription?.plan;
  const availableUpgrades = plans.filter(plan => {
    if (!currentPlan) return true;
    return plan.price > currentPlan.price || plan.messageLimit > currentPlan.messageLimit;
  });

  const handleSelectPlan = (planCode: string) => {
    // Store return path
    localStorage.setItem('returnAfterUpgrade', '/dashboard');
    
    // Navigate to checkout
    navigate(`/checkout?planCode=${encodeURIComponent(planCode)}`);
  };

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  if (plansLoading || subscriptionStatus.loading) {
    return (
      <div className="min-h-screen bg-gradient-dashboard flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading upgrade options...</p>
        </div>
      </div>
    );
  }

  const usagePercentage = subscriptionStatus.activeSubscription ? 
    (subscriptionStatus.activeSubscription.messagesUsed / subscriptionStatus.activeSubscription.plan.messageLimit) * 100 : 0;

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
              <div className="p-3 rounded-full bg-warning/10">
                <Zap className="h-8 w-8 text-warning" />
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Upgrade Your Plan
            </h1>
            <p className="text-muted-foreground mt-2">
              You've reached your message limit. Upgrade to continue sending messages.
            </p>
          </div>
        </div>

        {/* Current Usage */}
        {subscriptionStatus.activeSubscription && (
          <Card className="mb-8 border-warning/20 bg-warning/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-warning">
                <TrendingUp className="h-5 w-5" />
                Current Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span>Messages Used This Month</span>
                  <span className="font-medium">
                    {subscriptionStatus.activeSubscription.messagesUsed.toLocaleString()} / {subscriptionStatus.activeSubscription.plan.messageLimit.toLocaleString()}
                  </span>
                </div>
                <Progress value={usagePercentage} className="h-3 [&>div]:bg-warning" />
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{subscriptionStatus.activeSubscription.plan.name}</Badge>
                  <span className="text-sm text-destructive font-medium">
                    {subscriptionStatus.activeSubscription.remainingMessages} messages remaining
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upgrade Options */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableUpgrades.map((plan, index) => {
            const isRecommended = index === 0;
            const monthlyPrice = plan.months > 1 ? plan.price / plan.months : plan.price;
            
            return (
              <Card 
                key={plan.code}
                className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${
                  isRecommended ? 'ring-2 ring-primary border-primary' : 'border-gray-200'
                }`}
              >
                {isRecommended && (
                  <div className="absolute top-0 left-0 right-0 bg-primary text-primary-foreground text-center py-2 text-sm font-semibold">
                    Recommended
                  </div>
                )}
                
                <CardHeader className={isRecommended ? 'pt-12' : 'pt-6'}>
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <div className="space-y-1">
                    <div className="text-3xl font-bold">
                      {plan.currency} {plan.price.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {plan.months > 1 ? (
                        <>
                          {plan.currency} {monthlyPrice.toFixed(0)}/month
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
                    Select {plan.name}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default UpgradePage;