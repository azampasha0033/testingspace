import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, MessageSquare, AlertTriangle } from 'lucide-react';
import { getClientIdByRole } from '@/utils/roleUtils';
import { API_CONFIG } from '@/config/api';

interface Subscription {
  id: string;
  status: string;
  startsAt: string;
  expiresAt: string;
  messagesUsed: number;
  remainingMessages: number;
  plan: {
    id: string;
    code: string;
    name: string;
    months: number;
    price: number;
    currency: string;
    features: string[];
    messageLimit: number;
  };
}

interface SubscriptionData {
  ok: boolean;
  clientId: string;
  subscriptions: Subscription[];
}

const getClientId = () => {
  const storedUser = localStorage.getItem('user');
  if (!storedUser) return null;
  try {
    const user = JSON.parse(storedUser);
    return user._id;
  } catch {
    return null;
  }
};

export const SubscriptionStatus = () => {
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubscription = async () => {
      const clientId = getClientId();
      if (!clientId) return;

      try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/subscriptions/details/${clientId}`, {
          headers: {
            ...API_CONFIG.COMMON_HEADERS
          }
        });
        const data = await response.json();
        if (data.ok) {
          setSubscriptionData(data);
        }
      } catch (error) {
        console.error('Error fetching subscription:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, []);

  const getDaysLeft = (expiresAt: string) => {
    const expiryDate = new Date(expiresAt);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  if (loading) return null;
  
  // Find active subscription
  const activeSubscription = subscriptionData?.subscriptions?.find(sub => sub.status === 'active') ||
                             subscriptionData?.subscriptions?.find(sub => new Date(sub.expiresAt) > new Date());

  if (!activeSubscription) {
    return (
      <div className="flex items-center space-x-2">
        <AlertTriangle className="w-4 h-4 text-destructive" />
        <span className="text-sm text-destructive">No active subscription</span>
      </div>
    );
  }

  const daysLeft = getDaysLeft(activeSubscription.expiresAt);

  return (
    <div className="flex items-center space-x-4">
      <div className="flex items-center space-x-2">
        <MessageSquare className="w-4 h-4" />
        <span className="text-sm">{activeSubscription.remainingMessages.toLocaleString()}</span>
      </div>
      <div className="flex items-center space-x-2">
        <Clock className="w-4 h-4" />
        <span className="text-sm">{daysLeft} days</span>
      </div>
      <Badge variant={activeSubscription.status === 'active' ? 'default' : 'secondary'}>
        {activeSubscription.plan.name}
      </Badge>
    </div>
  );
};
