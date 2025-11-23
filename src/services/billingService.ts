import { API_CONFIG } from '@/config/api';

interface Plan {
  name: string;
  code: string;
  price: number;
  months: number;
  features: string[];
  messageLimit?: number;
  currency: string;
}

interface ApiResponse<T = any> {
  ok?: boolean;
  success?: boolean;
  message?: string;
  error?: string;
  data?: T;
  plans?: Plan[];
  subscription?: any;
  Click2PayUrl?: string;
  subscriptionId?: string;
}

class BillingService {
  private async makeRequest<T = any>(
    endpoint: string,
    method: 'GET' | 'POST' = 'GET',
    payload?: any
  ): Promise<{ data: ApiResponse<T>; status: number; error?: string }> {
    try {

      const url = `${API_CONFIG.BASE_URL}${endpoint}`;
      const options: RequestInit = {
        method,
        headers: API_CONFIG.COMMON_HEADERS,
      };

      if (method !== 'GET' && payload) {
        options.body = JSON.stringify(payload);
      }

      const response = await fetch(url, options);
      const data = await response.json();
      
      return {
        data,
        status: response.status,
      };
    } catch (error) {
      console.error('API request error:', error);
      return {
        data: { ok: false, error: 'Network error occurred' },
        status: 500,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async listPlans() {
    return this.makeRequest('/api/plans', 'GET');
  }

  async getSubscription(clientId: string) {
    return this.makeRequest(`/api/subscription/${encodeURIComponent(clientId)}`, 'GET');
  }

  async subscribe(clientId: string, planCode: string, provider = 'manual', verified = true, overridePrice?: number) {
    const payload: any = {
      clientId,
      planCode,
      provider,
      verified
    };
    
    if (overridePrice !== undefined) {
      payload.overridePrice = overridePrice;
    }
    
    return this.makeRequest('/api/subscribe', 'POST', payload);
  }

  async registerClient(payload: {
    clientId: string;
    name: string;
    plan: string;
    siteUrl: string;
    user_id: string;
    expiresAt?: string;
  }) {
    return this.makeRequest('/register-client', 'POST', payload);
  }

  async validatePromoCode(code: string, totalAmount: number, userId: string) {
    const payload = {
      code,
      totalAmount,
      userId
    };
    
    return this.makeRequest('/api/v1/checkout/validate-promo', 'POST', payload);
  }
}

export const billingService = new BillingService();
