import { useState, useEffect } from 'react';
import { subscriptionService } from '@/services/subscriptionService';

interface SubscriptionState {
  subscribed: boolean;
  subscription_tier?: string;
  subscription_end?: string;
  loading: boolean;
  error?: string;
}

export const useSubscription = (clientId?: string) => {
  const [subscriptionState, setSubscriptionState] = useState<SubscriptionState>({
    subscribed: false,
    loading: true
  });

  const checkSubscription = async () => {
    if (!clientId) {
      setSubscriptionState({
        subscribed: false,
        loading: false,
        error: 'No client ID provided'
      });
      return;
    }

    setSubscriptionState(prev => ({ ...prev, loading: true, error: undefined }));
    
    try {
      const result = await subscriptionService.checkSubscription(clientId);
      
      if (result.ok) {
        setSubscriptionState({
          subscribed: result.subscribed,
          subscription_tier: result.subscription_tier,
          subscription_end: result.subscription_end,
          loading: false
        });
      } else {
        setSubscriptionState({
          subscribed: false,
          loading: false,
          error: result.error
        });
      }
    } catch (error) {
      setSubscriptionState({
        subscribed: false,
        loading: false,
        error: 'Failed to check subscription'
      });
    }
  };

  useEffect(() => {
    if (clientId) {
      checkSubscription();
    }
  }, [clientId]);

  return {
    ...subscriptionState,
    refetch: checkSubscription
  };
};