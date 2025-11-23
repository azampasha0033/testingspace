import { API_CONFIG } from '@/config/api';
import { authService } from '@/services/authService';
import { apiKeyService } from './apiKeyService';
import { getClientIdByRole } from '@/utils/roleUtils';

export interface SendMessagePayload {
  clientId: string;
  to: string;
  type: 'message' | 'image' | 'video' | 'audio' | 'document' | 'poll';
  message?: string;
  mediaUrl?: string;
  fileName?: string;
  question?: string;
  options?: string[];
  introText?: string;
  allowMultipleAnswers?: boolean;
}

export interface SendMessageResponse {
  success: boolean;
  error?: string;
  messageId?: string;
  timestamp?: number;
  consumed?: number;
  remaining?: number;
}

// Helper function to get standardized clientId using role-based logic
const getClientId = () => {
  const storedUser = localStorage.getItem('user');
  
  if (!storedUser) {
    return null;
  }

  try {
    const user = JSON.parse(storedUser);
    // Use role-based clientId logic
    return getClientIdByRole(user);
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

export const messageSendService = {
  async sendMessage(payload: SendMessagePayload): Promise<SendMessageResponse> {
    try {
      //console.log('Sending message with payload:', payload);
      
      // Use standardized clientId resolution
      const resolvedClientId = getClientId();
      if (!resolvedClientId) {
        console.error('No clientId could be resolved from user data');
        throw new Error('Client ID not found. Please login again.');
      }

      //console.log('Using resolved clientId:', resolvedClientId);

      // Get API key from cache/localStorage first, then fetch if needed
      const apiKey = await apiKeyService.getApiKey(resolvedClientId);
      
      if (!apiKey) {
        console.error('Failed to get API key for clientId:', resolvedClientId);
        throw new Error('Failed to get API key. Please login again.');
      }
      //console.log('Retrieved API Key from server:', apiKey);

      // Normalize the phone number (remove non-digits)
      const normalizedTo = payload.to.replace(/\D+/g, '');
      if (!/^\d{10,15}$/.test(normalizedTo)) {
        throw new Error('Invalid recipient number. Use E.164 digits (10–15).');
      }

      // Build the request payload matching PHP backend structure
      const requestPayload: any = {
        clientId: resolvedClientId,
        to: normalizedTo,
        type: payload.type === 'message' ? 'message' : payload.type,
      };

      if (payload.type === 'poll') {
        if (!payload.question || !payload.options || payload.options.length === 0) {
          throw new Error('Poll requires question and options.');
        }
        requestPayload.question = payload.question;
        requestPayload.options = payload.options;
        if (payload.introText) requestPayload.introText = payload.introText;
        requestPayload.allowMultipleAnswers = payload.allowMultipleAnswers || false;
      } else if (['image', 'video', 'audio', 'document'].includes(payload.type)) {
        if (!payload.mediaUrl) {
          throw new Error('mediaUrl is required for media/document.');
        }
        
        // Validate media URL format
        if (!payload.mediaUrl.startsWith('http://') && !payload.mediaUrl.startsWith('https://')) {
          console.error('Invalid media URL format:', payload.mediaUrl);
          throw new Error('mediaUrl must be a valid HTTP/HTTPS URL.');
        }
        
        // Log the media URL for debugging
        console.log('Media URL being sent:', payload.mediaUrl);
        
        requestPayload.attachment = payload.mediaUrl;
        if (payload.fileName) requestPayload.filename = payload.fileName;
        if (payload.message) requestPayload.message = payload.message;
      } else {
        if (!payload.message) {
          throw new Error('message is required for text.');
        }
        requestPayload.type = 'message';
        requestPayload.message = payload.message;
      }

      const url = `${API_CONFIG.CHAT_BASE_URL}/send-message`;
      
      //console.log('Making POST request to:', url);
      //console.log('Request payload:', requestPayload);
      //console.log('Headers will include X-API-KEY:', apiKey);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(requestPayload)
      });

      //console.log('Response status:', response.status);

      const responseText = await response.text();
      //console.log('Raw response text:', responseText);

      if (responseText.trim().startsWith('<!DOCTYPE') || responseText.trim().startsWith('<html')) {
        console.error('Server returned HTML instead of JSON:', responseText);
        throw new Error(`Server error: Received HTML response instead of JSON. Check server logs and ensure the endpoint ${url} is correct.`);
      }

      let data;
      try {
        data = JSON.parse(responseText);
        //console.log('Parsed response data:', data);
      } catch (parseError) {
        console.error('Failed to parse response as JSON:', parseError);
        console.error('Response text was:', responseText);
        throw new Error(`Invalid JSON response from server: ${responseText.substring(0, 100)}...`);
      }

      if (!response.ok) {
        console.error('HTTP error response:', { status: response.status, data, requestPayload });
        
        // Handle specific error codes
        if (response.status === 402) {
          throw new Error('Payment Required: Your subscription has insufficient credits or has expired. Please check your billing settings.');
        } else if (response.status === 401) {
          throw new Error('Unauthorized: Invalid API key. Please check your authentication settings.');
        } else if (response.status === 403) {
          throw new Error('Forbidden: You do not have permission to send messages.');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please wait before sending more messages.');
        } else if (response.status === 500 && data.error?.includes('Evaluation failed')) {
          // Handle specific backend evaluation errors
          console.error('Backend evaluation failed:', data.error, 'for payload:', requestPayload);
          if (payload.type === 'image' || payload.type === 'video' || payload.type === 'audio' || payload.type === 'document') {
            throw new Error(`Failed to send ${payload.type}. The media file may be corrupted, inaccessible, or in an unsupported format. Please check the file URL: ${payload.mediaUrl}`);
          }
          throw new Error('Message processing failed on the server. Please try again with different content.');
        }
        
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      // Return the response as-is since it already has the correct format
      return data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  async sendTextMessage(clientId: string, to: string, message: string): Promise<SendMessageResponse> {
    return this.sendMessage({
      clientId,
      to,
      type: 'message',
      message
    });
  },

  async sendMediaMessage(
    clientId: string, 
    to: string, 
    type: 'image' | 'video' | 'audio' | 'document',
    mediaUrl: string,
    caption?: string,
    fileName?: string
  ): Promise<SendMessageResponse> {
    return this.sendMessage({
      clientId,
      to,
      type,
      mediaUrl,
      message: caption,
      fileName
    });
  },

  async sendPoll(
    clientId: string,
    to: string,
    question: string,
    options: string[],
    introText?: string,
    allowMultipleAnswers: boolean = false
  ): Promise<SendMessageResponse> {
    return this.sendMessage({
      clientId,
      to,
      type: 'poll',
      question,
      options,
      introText,
      allowMultipleAnswers
    });
  }
};
