
import { API_CONFIG } from '@/config/api';

export interface ChatContact {
  id: string;
  name: string;
  phone: string;
  lastMessage: string;
  timestamp: number;
  unreadCount: number;
  profilePicUrl?: string;
  savedName?: string;
  pushname?: string;
  notifyName?: string;
  number?: string;
  agentId?: string;
  status?: string;
  labels?: Array<{
    id: string;
    name: string;
    color: string | null;
  }>;
  presence?: 'online' | 'typing' | 'recording' | 'offline';
  lastSeen?: number;
  updatedAt?: number;
}

export interface ChatMessage {
  id: string;
  body: string;
  fromMe: boolean;
  timestamp: number;
  type: string;
  hasMedia: boolean;
  mediaUrl?: string;
  from?: string;
  to?: string;
}

export interface ChatData {
  contact: ChatContact;
  messages: ChatMessage[];
}

// Helper function to safely parse JSON with fallback
const safeJsonParse = (text: string, fallback: any = {}) => {
  try {
    return JSON.parse(text);
  } catch (error) {
    console.error('JSON parse error:', error);
    
    // Try to find and fix common JSON issues
    let fixedText = text;
    
    // Remove any trailing incomplete strings or objects
    const lastValidBrace = fixedText.lastIndexOf('}');
    const lastValidBracket = fixedText.lastIndexOf(']');
    const lastValidChar = Math.max(lastValidBrace, lastValidBracket);
    
    if (lastValidChar > 0 && lastValidChar < fixedText.length - 1) {
      fixedText = fixedText.substring(0, lastValidChar + 1);
      
      
      try {
        return JSON.parse(fixedText);
      } catch (retryError) {
        console.error('JSON fix attempt failed:', retryError);
      }
    }
    
    return fallback;
  }
};

// Helper to clean display names (remove @c.us suffix)
const cleanDisplayName = (name: string): string => {
  return name.replace(/@c\.us$/i, '');
};

// Helper to check if chat should be hidden (@g.us groups)
const shouldHideChat = (chatId: string): boolean => {
  return chatId.endsWith('@g.us');
};

export const chatService = {
  async fetchChats(clientId: string): Promise<ChatContact[]> {
    try {
      
      
      if (!clientId || typeof clientId !== 'string' || clientId.trim() === '') {
        throw new Error('Invalid clientId provided to fetchChats');
      }

      const url = `${API_CONFIG.CHAT_BASE_URL}/chats/${encodeURIComponent(clientId)}`;
      
      
      // Get stored API key if available (same as ApiKeyManager)
      const storedApiKey = localStorage.getItem('apiKey');
      
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          ...API_CONFIG.COMMON_HEADERS,
          'Accept': 'application/json',
          'apiKey': storedApiKey || ''
        }
      });

      //console.log('Response status:', response.status, 'Status text:', response.statusText);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          const errorData = await response.text();
          console.error('Error response body:', errorData);
          
          const parsedError = safeJsonParse(errorData);
          if (parsedError.message || parsedError.error) {
            errorMessage += ` - ${parsedError.message || parsedError.error}`;
          }
        } catch (readError) {
          console.error('Could not read error response:', readError);
        }
        
        throw new Error(errorMessage);
      }

      const responseText = await response.text();
      const data = safeJsonParse(responseText, { chats: [] });
      //console.log('Chats API response:', data);

      const chatsArray = data.chats || data;
      
      if (Array.isArray(chatsArray)) {
        const chats = chatsArray
          .filter((chat: any) => {
            const chatId = chat.id || chat.chatId || chat.phone;
            // Hide groups (@g.us) completely
            return !shouldHideChat(chatId);
          })
          .map((chat: any) => {
            const chatId = chat.id || chat.chatId || chat.phone;
            const rawName = chat.savedName || chat.pushname || chat.notifyName || chat.name || chat.contact?.name || chat.number || chat.phone || 'Unknown';
            const rawPhone = chat.phone || chat.contact?.phone || chat.number || chat.id || '';
            
            return {
              id: chatId,
              name: cleanDisplayName(rawName),
              phone: cleanDisplayName(rawPhone),
              lastMessage: chat.lastMessage?.body || chat.lastMessage || 'No messages',
              timestamp: chat.lastMessage?.timestamp || chat.timestamp || Date.now(),
              unreadCount: chat.unreadCount || 0,
              profilePicUrl: chat.profilePicUrl || null,
              agentId: chat.agentId,
              status: chat.status,
              labels: chat.labels || []
            };
          });

        //console.log('Processed chats:', chats.length, 'chats found');
        return chats.sort((a, b) => b.timestamp - a.timestamp);
      }

      console.warn('No chats array found in response, returning empty array');
      return [];
    } catch (error) {
      console.error('Error fetching chats:', error);
      
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          stack: error.stack,
          clientId,
          apiUrl: `${API_CONFIG.CHAT_BASE_URL}/chats/${encodeURIComponent(clientId)}`
        });
      }
      
      throw error;
    }
  },

  async fetchChatMessages(clientId: string, chatId: string, offset: number = 0, limit: number = 40): Promise<ChatMessage[]> {
    try {
      //console.log('Fetching messages for clientId:', clientId, 'chatId:', chatId, 'offset:', offset, 'limit:', limit);
      
      if (!clientId || typeof clientId !== 'string' || clientId.trim() === '') {
        throw new Error('Invalid clientId provided to fetchChatMessages');
      }
      
      if (!chatId || typeof chatId !== 'string' || chatId.trim() === '') {
        throw new Error('Invalid chatId provided to fetchChatMessages');
      }

      // Skip status@broadcast as it's causing JSON issues
      if (chatId === 'status@broadcast') {
        //console.log('Skipping status@broadcast chat due to known JSON issues');
        return [];
      }
      
      const url = `${API_CONFIG.CHAT_BASE_URL}/messages/${encodeURIComponent(clientId)}/${encodeURIComponent(chatId)}?offset=${offset}&limit=${limit}`;
      //console.log('Fetching messages from URL:', url);
      
      // Get stored API key if available (same as ApiKeyManager)
      const storedApiKey = localStorage.getItem('apiKey');
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          ...API_CONFIG.COMMON_HEADERS,
          'Accept': 'application/json',
          'apiKey': storedApiKey || ''
        }
      });

      //console.log('Messages response status:', response.status, 'Status text:', response.statusText);

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          const errorData = await response.text();
          console.error('Messages error response body:', errorData);
          
          const parsedError = safeJsonParse(errorData);
          if (parsedError.message || parsedError.error) {
            errorMessage += ` - ${parsedError.message || parsedError.error}`;
          }
        } catch (readError) {
          console.error('Could not read messages error response:', readError);
        }
        
        throw new Error(errorMessage);
      }

      const responseText = await response.text();
      const data = safeJsonParse(responseText, { messages: [] });
      //console.log('Messages API response:', data);

      const messagesArray = data.messages || data;

      if (Array.isArray(messagesArray)) {
        const processedMessages = messagesArray.map((message: any) => {
          let body = '';
          let hasMedia = false;
          let mediaUrl = message.mediaUrl || null;

          // Handle different message types
          switch (message.type) {
            case 'chat':
              body = message.body || 'No text body';
              break;
            case 'image':
              body = message.body || 'Image';
              hasMedia = true;
              break;
            case 'video':
              body = message.body || 'Video';
              hasMedia = true;
              break;
            case 'document':
              body = message.body || 'Document';
              hasMedia = true;
              break;
            case 'ptt':
              body = message.body || 'Voice message';
              hasMedia = true;
              break;
            case 'call_log':
              body = message.body || 'Call';
              break;
            case 'poll_creation':
              body = message.body || 'Poll created';
              break;
            case 'order':
              body = ''; // Keep body empty for orders so the UI renders the order component
              break;
            default:
              body = message.body || 'Unknown message type';
              break;
          }

          const messageId = message.id || '';
          const fromMe = messageId.startsWith('true_');
          
          //console.log(`Message ${messageId}: fromMe=${fromMe} (${fromMe ? 'SENT - will display RIGHT' : 'RECEIVED - will display LEFT'} based on ID prefix)`);

          // Log order messages for debugging
          if (message.type === 'order') {
            console.log('📦 Processing order message:', {
              id: messageId,
              hasOrderInfo: !!message.orderInfo,
              orderInfo: message.orderInfo
            });
          }

          return {
            id: messageId || `${Date.now()}-${Math.random()}`,
            body,
            fromMe,
            timestamp: message.timestamp || Date.now(),
            type: message.type || 'text',
            hasMedia,
            mediaUrl,
            from: message.from,
            to: message.to,
            orderInfo: message.orderInfo
          };
        }).sort((a, b) => a.timestamp - b.timestamp);

        //console.log('Processed messages:', processedMessages.length, 'messages found');
        return processedMessages;
      }

      console.warn('No messages array found in response, returning empty array');
      return [];
    } catch (error) {
      console.error('Error fetching chat messages:', error);
      
      if (error instanceof Error) {
        console.error('Messages error details:', {
          message: error.message,
          stack: error.stack,
          clientId,
          chatId,
          offset,
          limit,
          apiUrl: `${API_CONFIG.CHAT_BASE_URL}/messages/${encodeURIComponent(clientId)}/${encodeURIComponent(chatId)}`
        });
      }
      
      // Return empty array instead of throwing to prevent UI crashes
      return [];
    }
  }
};
