
import { billingService } from '@/services/billingService';
import { API_CONFIG } from '@/config/api';
import { getClientIdByRole } from './roleUtils';

export const checkUserSubscriptionStatus = async (userId: string) => {
  try {
    //console.log('Checking subscription status by user _id');
    
    // Get the stored user data to access _id
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      //console.log('No user data found in localStorage');
      return { hasSubscription: false, reason: 'no_user_data' };
    }
    
    const user = JSON.parse(storedUser);
    const clientId = getClientIdByRole(user); // Use role-based clientId logic
    
    if (!clientId) {
      //console.log('No clientId found in user data');
      return { hasSubscription: false, reason: 'no_client_id' };
    }
    
    //console.log('Using role-based clientId for subscription check:', clientId);
    
    // Use the centralized base URL from API_CONFIG
    const response = await fetch(`${API_CONFIG.BASE_URL}/subscriptions/status/by-client/${clientId}`, {
      method: 'GET',
      headers: API_CONFIG.COMMON_HEADERS
    });
    
    //console.log('Subscription status response:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      //console.log('Subscription data:', data);
      
      // Check if the response indicates an active plan
      if (data.ok && (data.hasActivePlan === true || data.hasActiveSubscription === true || data.active === true)) {
        return {
          hasSubscription: true,
          subscription: data
        };
      } else {
        //console.log('No active subscription found. API response:', data);
        return { hasSubscription: false, reason: 'inactive' };
      }
    } else {
      //console.log('Subscription check failed with status:', response.status);
      const errorData = await response.json().catch(() => null);
      //console.log('Error response:', errorData);
      return { hasSubscription: false, reason: 'api_error' };
    }
  } catch (error) {
    console.error('Error checking subscription:', error);
    return { hasSubscription: false, reason: 'error' };
  }
};

export const checkWhatsAppConnection = async (clientId: string) => {
  try {
    //console.log('⚡ FAST WhatsApp connection check for client:', clientId);
    
    // Get the stored user data to access _id
    const storedUser = localStorage.getItem('user');
    let clientIdToUse = clientId;
    
    if (storedUser) {
      const user = JSON.parse(storedUser);
      // Use role-based clientId logic
      clientIdToUse = getClientIdByRole(user);
      //console.log('⚡ Using role-based clientId for WhatsApp check:', clientIdToUse);
    }
    
    // Try to check if WhatsApp is connected via the API with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
    
    const response = await fetch(`${API_CONFIG.CHAT_BASE_URL}/status/${clientIdToUse}`, {
      headers: API_CONFIG.COMMON_HEADERS,
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      //console.log('⚡ WhatsApp status:', data);
      
      // Check for both 'connected' and 'ready' fields to determine if WhatsApp is connected
      const isConnected = data.connected === true || data.ready === true || data.status === 'ready';
      //console.log('⚡ WhatsApp connection status:', isConnected ? 'Connected' : 'Not connected');
      
      return { isConnected };
    } else {
      //console.log('⚡ WhatsApp status check failed, assuming not connected');
      return { isConnected: false };
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      //console.log('⚡ WhatsApp status check timeout, assuming not connected');
    } else {
      console.error('❌ Error checking WhatsApp connection:', error);
    }
    // Default to not connected if we can't check
    return { isConnected: false };
  }
};
