import { API_CONFIG } from '@/config/api';

interface SubscriptionResponse {
  ok: boolean;
  subscribed: boolean;
  subscription_tier?: string;
  subscription_end?: string;
  error?: string;
  message?: string;
}

class SubscriptionService {
  async checkSubscription(clientId: string): Promise<SubscriptionResponse> {
    try {
      //console.log('Checking subscription for clientId:', clientId);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/subscriptions/status/by-client/${clientId}`, {
        method: 'GET',
        headers: {
          ...API_CONFIG.COMMON_HEADERS,
          'Authorization': `Bearer ${localStorage.getItem('jwt')}`
        }
      });

      const data = await response.json();
      //console.log('Subscription status response:', data);

      if (response.ok && data.ok) {
        return {
          ok: true,
          subscribed: data.hasActivePlan || false,
          subscription_tier: data.subscription?.planName,
          subscription_end: data.subscription?.startsAt
        };
      } else {
        return {
          ok: false,
          subscribed: false,
          error: data.error || data.message || 'Failed to check subscription'
        };
      }
    } catch (error) {
      console.error('Subscription check error:', error);
      return {
        ok: false,
        subscribed: false,
        error: 'Network error occurred'
      };
    }
  }

  async getSubscriptionDetails(clientId: string) {
    try {
      //console.log('Getting subscription details for clientId:', clientId);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/subscriptions/details/${clientId}`, {
        method: 'GET',
        headers: {
          ...API_CONFIG.COMMON_HEADERS,
          'Authorization': `Bearer ${localStorage.getItem('jwt')}`
        }
      });

      const data = await response.json();
      //console.log('Subscription details response:', data);

      return response.ok ? data : null;
    } catch (error) {
      console.error('Get subscription details error:', error);
      return null;
    }
  }
}

export const subscriptionService = new SubscriptionService();