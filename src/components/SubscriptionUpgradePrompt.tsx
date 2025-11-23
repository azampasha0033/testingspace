import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, CreditCard, ArrowRight, Zap } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SubscriptionUpgradePromptProps {
  subscriptionData?: {
    messagesUsed: number;
    remainingMessages: number;
    plan: {
      name: string;
      messageLimit: number;
    };
    status: string;
    expiresAt: string;
  } | null;
  onUpgrade?: () => void;
  compact?: boolean;
}

export const SubscriptionUpgradePrompt = ({ 
  subscriptionData, 
  onUpgrade,
  compact = false 
}: SubscriptionUpgradePromptProps) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  if (!subscriptionData) {
    return null;
  }

  const usagePercentage = (subscriptionData.messagesUsed / subscriptionData.plan.messageLimit) * 100;
  const isNearLimit = usagePercentage >= 80;
  const isAtLimit = subscriptionData.remainingMessages <= 0;
  
  // Check if subscription is expired
  const isExpired = new Date(subscriptionData.expiresAt) <= new Date();
  const isInactive = subscriptionData.status !== 'active';

  // Don't show if everything is fine
  if (!isNearLimit && !isAtLimit && !isExpired && !isInactive) {
    return null;
  }

  const handleUpgrade = async () => {
    setLoading(true);
    
    // Store current location to return to after upgrade
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;
    localStorage.setItem('returnAfterUpgrade', `${currentPath}${currentSearch}`);
    
    if (onUpgrade) {
      onUpgrade();
    } else {
      // Navigate to specialized upgrade/reactivation flows
      if (isExpired || isInactive) {
        navigate('/reactivation');
      } else if (isAtLimit || isNearLimit) {
        navigate('/upgrade');
      } else {
        navigate('/plans');
      }
    }
    
    setLoading(false);
  };

  const getAlertVariant = () => {
    if (isAtLimit || isExpired || isInactive) return 'destructive';
    if (isNearLimit) return 'default';
    return 'default';
  };

  const getAlertMessage = () => {
    if (isExpired) return 'Your subscription has expired. Reactivate to continue using all features.';
    if (isInactive) return 'Your subscription is inactive. Please reactivate your plan.';
    if (isAtLimit) return 'You\'ve reached your message limit. Upgrade to continue sending messages.';
    if (isNearLimit) return 'You\'re approaching your message limit. Consider upgrading your plan.';
    return '';
  };

  const getButtonText = () => {
    if (isExpired || isInactive) return 'Reactivate Plan';
    if (isAtLimit) return 'Upgrade Now';
    return 'View Plans';
  };

  const getButtonIcon = () => {
    if (isExpired || isInactive) return <CreditCard className="w-4 h-4" />;
    if (isAtLimit) return <Zap className="w-4 h-4" />;
    return <ArrowRight className="w-4 h-4" />;
  };

  if (compact) {
    return (
      <Alert variant={getAlertVariant()} className="mb-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <span>{getAlertMessage()}</span>
          <Button
            size="sm"
            variant={isAtLimit || isExpired || isInactive ? 'default' : 'outline'}
            onClick={handleUpgrade}
            disabled={loading}
            className="ml-4"
          >
            {loading ? 'Loading...' : getButtonText()}
            {!loading && getButtonIcon()}
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="border-warning bg-warning/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-warning">
          <AlertTriangle className="h-5 w-5" />
          {isExpired || isInactive ? 'Subscription Issue' : 'Usage Alert'}
        </CardTitle>
        <CardDescription>
          {getAlertMessage()}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isExpired && !isInactive && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Messages Used</span>
              <span className="font-medium">
                {subscriptionData.messagesUsed.toLocaleString()}/{subscriptionData.plan.messageLimit.toLocaleString()}
              </span>
            </div>
            <Progress 
              value={usagePercentage} 
              className={`h-3 ${isAtLimit ? '[&>div]:bg-destructive' : isNearLimit ? '[&>div]:bg-warning' : ''}`}
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{subscriptionData.remainingMessages.toLocaleString()} messages remaining</span>
              <Badge variant={subscriptionData.plan.name.includes('Pro') ? 'default' : 'secondary'}>
                {subscriptionData.plan.name}
              </Badge>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button 
            onClick={handleUpgrade}
            disabled={loading}
            variant={isAtLimit || isExpired || isInactive ? 'default' : 'outline'}
            className="flex-1"
          >
            {loading ? 'Loading...' : getButtonText()}
            {!loading && getButtonIcon()}
          </Button>
          
          {isNearLimit && !isAtLimit && !isExpired && !isInactive && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => {
                // Hide this prompt temporarily
                const element = document.querySelector('[data-upgrade-prompt]');
                if (element) {
                  (element as HTMLElement).style.display = 'none';
                }
              }}
            >
              Later
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};