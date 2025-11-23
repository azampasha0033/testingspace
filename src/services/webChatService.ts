import { API_CONFIG } from '@/config/api';

export interface WebChatMessage {
  id: string;
  body: string;
  fromAgent: boolean;
  timestamp: number;
  channel?: string;
  chatId: string;
  clientId: string;
  type?: string;
  orderInfo?: {
    subtotal: number;
    total: number;
    currency: string;
    products: Array<{
      id: string;
      name: string;
      price: number;
      quantity: number;
    }>;
  };
}

class WebChatService {
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    };

    const token = localStorage.getItem('jwt');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async fetchChatHistory(clientId: string, chatId: string): Promise<WebChatMessage[]> {
    try {
      //console.log('📥 Fetching web chat history for:', { clientId, chatId });
      const data = await this.makeRequest(`/api/webchat/${clientId}/${chatId}/messages`);
      return data.messages || [];
    } catch (error) {
      console.error('❌ Error fetching web chat history:', error);
      return [];
    }
  }
}

export const webChatService = new WebChatService();