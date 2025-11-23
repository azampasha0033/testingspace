import { API_CONFIG } from '@/config/api';
import { socketService } from './socketService';
import { webChatSocketService } from './webChatSocketService';
import { cleanupGlobalSocket } from '@/hooks/useClientSocket';
import { apiKeyService } from './apiKeyService';

interface ApiResponse<T = any> {
  ok: boolean;
  status?: string;
  message?: string;
  error?: string;
  data?: T;
  token?: string;
  user?: any;
  apiKey?: string;
}

class AuthService {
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
      return {
        data: { ok: false, error: 'Network error occurred' },
        status: 500,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async fetchApiKey(userId: string) {
    const response = await this.makeRequest(`/get-api-key/${userId}`, 'GET');
    return response;
  }

  async signup(signupData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    clientId?: string;
  }) {
    return this.makeRequest('/auth/signup', 'POST', signupData);
  }

  async verifyPhone(phone: string, code: string) {
    return this.makeRequest('/auth/verify-phone', 'POST', { phone, code });
  }

  async resendOTP(phone: string) {
    return this.makeRequest('/auth/resend-otp', 'POST', { phone });
  }

  async login(identifier: string, password: string) {
    return this.makeRequest('/auth/login', 'POST', { identifier, password });
  }

  async forgotPassword(identifier: string) {
    return this.makeRequest('/auth/forgot-password', 'POST', { identifier });
  }

  async resetPassword(identifier: string, code: string, newPassword: string) {
    return this.makeRequest('/auth/reset-password', 'POST', { 
      identifier, 
      code, 
      newPassword 
    });
  }

  async changePassword(clientId: string, oldPassword: string, newPassword: string) {
    return this.makeRequest('/auth/change-password', 'POST', {
      clientId,
      oldPassword,
      newPassword
    });
  }

  async agentLogout(agentId: string) {
    return this.makeRequest('/api/agents/logout', 'POST', { agentId });
  }

  async logout() {
    // Check if user is an agent and call agent logout endpoint
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user?.role === 'agent' && user?._id) {
        await this.agentLogout(user._id);
      }
    } catch (error) {
      // Silent error handling
    }

    // Disconnect all socket connections to prevent backend load
    try {
      socketService.disconnect();
    } catch (error) {
      // Silent error handling
    }

    try {
      webChatSocketService.disconnect();
    } catch (error) {
      // Silent error handling
    }

    try {
      cleanupGlobalSocket();
    } catch (error) {
      // Silent error handling
    }

    // Clear API key cache
    apiKeyService.clearCache();

    // Clear ALL browser storage
    try {
      // Clear localStorage
      localStorage.clear();
      
      // Clear sessionStorage
      sessionStorage.clear();
      
      // Clear all IndexedDB databases
      if (window.indexedDB) {
        const databases = await window.indexedDB.databases();
        databases.forEach(db => {
          if (db.name) {
            window.indexedDB.deleteDatabase(db.name);
          }
        });
      }
      
      // Clear all caches if Cache API is available
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
      }
    } catch (error) {
      // Silent error handling for cleanup
      console.error('Error during storage cleanup:', error);
    }
    
    // Force a hard redirect to login page to ensure clean state
    window.location.href = '/login';
  }
}

export const authService = new AuthService();