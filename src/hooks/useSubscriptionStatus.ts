import { useState, useEffect, useCallback } from 'react';
import { API_CONFIG } from '@/config/api';
import { getClientIdByRole } from '@/utils/roleUtils';

// -------------------- Types --------------------

export interface Subscription {
  id: string;
  status: string;
  startsAt: string;
  expiresAt: string | null;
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
  subscription?: Subscription; // singular
}

interface SubscriptionStatus {
  data: SubscriptionData | null;
  activeSubscription: Subscription | null;
  loading: boolean;
  error: string | null;
  needsUpgrade: boolean;
  needsReactivation: boolean;
  isExpired: boolean;
  isNearLimit: boolean;
  isAtLimit: boolean;
  refetch: () => Promise<void>;
}

// -------------------- Hook --------------------

export const useSubscriptionStatus = (): SubscriptionStatus => {
  const [data, setData] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Extract clientId from localStorage
  const getClientId = useCallback((): string | null => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) return null;
    try {
      const user = JSON.parse(storedUser);
      return getClientIdByRole(user);
    } catch {
      return null;
    }
  }, []);

  // Fetch subscription details from API
  const fetchSubscription = useCallback(async () => {
    const clientId = getClientId();
    if (!clientId) {
      setLoading(false);
      setError('No client ID found');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_CONFIG.BASE_URL}/subscriptions/details/${clientId}`,
        { headers: { ...API_CONFIG.COMMON_HEADERS } }
      );

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const responseData = await response.json();

      if (responseData.ok) {
        setData(responseData);
      } else {
        // No active subscription found
        setData(null);
        setError(null);
      }
    } catch (err) {
      console.error('Error fetching subscription:', err);
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  }, [getClientId]);

  // Initial + periodic fetch (every 5 minutes)
  useEffect(() => {
    fetchSubscription();
    const interval = setInterval(fetchSubscription, 5 * 60 * 1000); // 5 mins
    return () => clearInterval(interval);
  }, [fetchSubscription]);

  // -------------------- Derived State --------------------

  const activeSubscription =
    data?.subscription && data.subscription.status === 'active'
      ? data.subscription
      : null;

  const isExpired = activeSubscription?.expiresAt
    ? new Date(activeSubscription.expiresAt).getTime() <= Date.now()
    : true;

  const isInactive = activeSubscription
    ? activeSubscription.status !== 'active'
    : true;

  const usagePercentage = activeSubscription
    ? (activeSubscription.messagesUsed /
        activeSubscription.plan.messageLimit) *
      100
    : 0;

  const isNearLimit = usagePercentage >= 80;
  const isAtLimit =
    !!activeSubscription && activeSubscription.remainingMessages <= 0;

  const needsReactivation =
    isExpired || isInactive || !activeSubscription;

  const needsUpgrade = isAtLimit && !needsReactivation;

  // -------------------- Return --------------------

  return {
    data,
    activeSubscription,
    loading,
    error,
    needsUpgrade,
    needsReactivation,
    isExpired,
    isNearLimit,
    isAtLimit,
    refetch: fetchSubscription,
  };
};
