import { authService } from './authService';

class ApiKeyService {
  private apiKeyCache: Map<string, string> = new Map();
  private pendingRequests: Map<string, Promise<string | null>> = new Map();

  /**
   * Get API key with caching - checks localStorage first, then cache, then fetches from API
   * Prevents multiple simultaneous API calls for the same clientId
   */
  async getApiKey(clientId: string): Promise<string | null> {
    // First check localStorage for the current user's API key
    const storedApiKey = localStorage.getItem('apiKey');
    const storedUser = localStorage.getItem('user');
    
    if (storedApiKey && storedUser) {
      try {
        const user = JSON.parse(storedUser);
        // Check if the stored API key belongs to the current clientId
        if (user.clientId === clientId || user._id === clientId) {
          return storedApiKey;
        }
      } catch (error) {
        // Invalid JSON in localStorage, continue to other methods
      }
    }

    // Check in-memory cache
    const cachedKey = this.apiKeyCache.get(clientId);
    if (cachedKey) {
      return cachedKey;
    }

    // Check if there's already a pending request for this clientId
    const pendingRequest = this.pendingRequests.get(clientId);
    if (pendingRequest) {
      return pendingRequest;
    }

    // Create a new request and cache the promise
    const apiKeyPromise = this.fetchAndCacheApiKey(clientId);
    this.pendingRequests.set(clientId, apiKeyPromise);

    try {
      const result = await apiKeyPromise;
      return result;
    } finally {
      // Remove the pending request once it's completed
      this.pendingRequests.delete(clientId);
    }
  }

  /**
   * Private method to fetch and cache API key
   */
  private async fetchAndCacheApiKey(clientId: string): Promise<string | null> {
    try {
      const apiKeyResponse = await authService.fetchApiKey(clientId);
      
      if (apiKeyResponse.status === 200 && apiKeyResponse.data.ok && apiKeyResponse.data.apiKey) {
        const apiKey = apiKeyResponse.data.apiKey;
        
        // Cache the API key
        this.apiKeyCache.set(clientId, apiKey);
        
        // Update localStorage if this is for the current user
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try {
            const user = JSON.parse(storedUser);
            if (user.clientId === clientId || user._id === clientId) {
              localStorage.setItem('apiKey', apiKey);
            }
          } catch (error) {
            // Ignore localStorage update errors
          }
        }
        
        return apiKey;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching API key:', error);
      return null;
    }
  }

  /**
   * Clear cached API key for a specific client
   */
  clearCache(clientId?: string): void {
    if (clientId) {
      this.apiKeyCache.delete(clientId);
      this.pendingRequests.delete(clientId);
    } else {
      this.apiKeyCache.clear();
      this.pendingRequests.clear();
    }
  }

  /**
   * Update cached API key (useful after regeneration)
   */
  setCachedApiKey(clientId: string, apiKey: string): void {
    this.apiKeyCache.set(clientId, apiKey);
    
    // Update localStorage if this is for the current user
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user.clientId === clientId || user._id === clientId) {
          localStorage.setItem('apiKey', apiKey);
        }
      } catch (error) {
        // Ignore localStorage update errors
      }
    }
  }
}

export const apiKeyService = new ApiKeyService();