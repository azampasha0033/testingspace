import { API_CONFIG } from '@/config/api';

export interface OrderProduct {
  id?: string;
  productId?: string;
  name: string;
  price: number;
  quantity: number;
  currency?: string;
}

export interface Order {
  _id?: string;
  clientId: string;
  customerId: string;
  orderId?: string;
  chatId: string;
  total: number;
  subtotal: number;
  currency: string;
  products: OrderProduct[];
  notes?: string;
  status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt?: string;
  updatedAt?: string;
}

class OrderService {
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    };

    const token = localStorage.getItem('jwt');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const apiKey = localStorage.getItem('apiKey');
    if (apiKey) {
      defaultHeaders['apiKey'] = apiKey;
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async createOrder(clientId: string, orderData: Omit<Order, '_id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    console.log('Creating order for clientId:', clientId);
    return this.makeRequest(`/api/orders/${clientId}`, {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async addManualOrder(clientId: string, orderData: Omit<Order, '_id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    return this.makeRequest(`/api/orders/manual/${clientId}`, {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getOrders(clientId: string, customerId?: string): Promise<Order[]> {
    const query = customerId ? `?customerId=${customerId}` : '';
    console.log('Fetching orders for clientId:', clientId, 'with query:', query);
    try {
      const response = await this.makeRequest(`/api/orders/${clientId}${query}`);
      console.log('Raw API response:', response);
      
      // Handle different response structures
      if (Array.isArray(response)) {
        return response;
      } else if (response && typeof response === 'object') {
        // Check common response wrapper patterns
        if (Array.isArray(response.orders)) {
          return response.orders;
        } else if (Array.isArray(response.data)) {
          return response.data;
        } else if (Array.isArray(response.results)) {
          return response.results;
        }
      }
      
      console.warn('API response is not an array:', response);
      return [];
    } catch (error) {
      console.error('Error in getOrders:', error);
      throw error;
    }
  }

  async getOrder(clientId: string, orderId: string): Promise<Order> {
    return this.makeRequest(`/api/orders/${clientId}/order/${orderId}`);
  }

  async updateOrderStatus(clientId: string, orderId: string, status: Order['status']): Promise<Order> {
    return this.makeRequest(`/api/orders/${clientId}/status/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async deleteOrder(clientId: string, orderId: string): Promise<void> {
    return this.makeRequest(`/api/orders/${clientId}/${orderId}`, {
      method: 'DELETE',
    });
  }
}

export const orderService = new OrderService();
