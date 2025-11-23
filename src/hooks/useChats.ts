import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatService, ChatContact } from '@/services/chatService';
import { ChatMessage } from '@/types/chat';
import { messageSendService, SendMessagePayload } from '@/services/messageSendService';
import { useSocket } from '@/hooks/useSocket';
import { getClientIdByRole } from '@/utils/roleUtils';
import { notificationService } from '@/services/notificationService';
import { API_CONFIG } from '@/config/api';

export const useChats = () => {
  const navigate = useNavigate();
  const [chats, setChats] = useState<ChatContact[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatContact | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [messageOffset, setMessageOffset] = useState(0);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Use refs to maintain current state in socket callbacks
  const selectedChatRef = useRef<ChatContact | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);

  // Update refs when state changes
  useEffect(() => {
    selectedChatRef.current = selectedChat;
  }, [selectedChat]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Helper function to get clientId with enhanced validation
  const getClientId = () => {
    const storedUser = localStorage.getItem('user');
    
    if (!storedUser) {
      return null;
    }

    try {
      const user = JSON.parse(storedUser);
      
      // Use role-based clientId logic
      const clientId = getClientIdByRole(user);
      return clientId;
    } catch (error) {
      return null;
    }
  };

  const fetchChats = async () => {
    try {
      const clientId = getClientId();
      
      if (!clientId) {
        setLoading(false);
        return;
      }

      // Load from localStorage first for instant display
      const cacheKey = `chats_${clientId}`;
      const cachedData = localStorage.getItem(cacheKey);
      
      if (cachedData) {
        try {
          const parsedCache = JSON.parse(cachedData);
          const storedUser = localStorage.getItem('user');
          
          if (storedUser) {
            const user = JSON.parse(storedUser);
            if (user.role === 'agent') {
              const currentUserAgentId = user.id || user._id;
              setChats(parsedCache.filter((chat: ChatContact) => chat.agentId === currentUserAgentId));
            } else {
              setChats(parsedCache);
            }
          } else {
            setChats(parsedCache);
          }
          setLoading(false); // Already have cached data, no need to show loading
        } catch (e) {
          console.error('Failed to parse cached chats:', e);
        }
      } else {
        setLoading(true); // Only show loading if no cache
      }
      
      setError(null);

      const fetchedChats = await chatService.fetchChats(clientId);
      
      // Merge with cached data (deduplicate by ID)
      const mergedChats = cachedData ? (() => {
        const cached = JSON.parse(cachedData);
        const fetchedMap = new Map(fetchedChats.map(chat => [chat.id, chat]));
        
        // Update existing and add new
        const merged = cached.map((chat: ChatContact) => fetchedMap.get(chat.id) || chat);
        
        // Add new chats not in cache
        fetchedChats.forEach(chat => {
          if (!cached.some((c: ChatContact) => c.id === chat.id)) {
            merged.push(chat);
          }
        });
        
        return merged;
      })() : fetchedChats;
      
      // Save merged data to localStorage
      localStorage.setItem(cacheKey, JSON.stringify(mergedChats));
      
      // Filter chats for agents
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user.role === 'agent') {
          const currentUserAgentId = user.id || user._id;
          const filteredChats = mergedChats.filter(chat => chat.agentId === currentUserAgentId);
          setChats(filteredChats);
        } else {
          setChats(mergedChats);
        }
      } else {
        setChats(mergedChats);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load conversations';
      
      // Check if it's a session expiry error
      if (errorMessage.includes('session has expired') || 
          errorMessage.includes('HTTP error! status: 503') || 
          errorMessage.includes('restarting or not ready')) {
        setSessionExpired(true);
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchChatMessages = async (chatId: string, offset: number = 0) => {
    try {
      const clientId = getClientId();
      if (!clientId) {
        return;
      }

      // Load from cache first for instant display
      if (offset === 0) {
        const cacheKey = `messages_${clientId}_${chatId}`;
        const cachedData = localStorage.getItem(cacheKey);
        
        if (cachedData) {
          try {
            const parsedCache = JSON.parse(cachedData);
            setMessages(parsedCache);
            setMessageOffset(parsedCache.length);
            setMessagesLoading(false); // Already have cached data
          } catch (e) {
            console.error('Failed to parse cached messages:', e);
            setMessagesLoading(true);
          }
        } else {
          setMessagesLoading(true);
        }
      } else {
        setMessagesLoading(true);
      }

      // Fetch only 50 messages initially for faster loading
      const limit = 50;
      const fetchedMessages = await chatService.fetchChatMessages(clientId, chatId, offset, limit);
      
      if (offset === 0) {
        setMessages(fetchedMessages);
        setMessageOffset(fetchedMessages.length);
        
        // Cache the messages
        const cacheKey = `messages_${clientId}_${chatId}`;
        localStorage.setItem(cacheKey, JSON.stringify(fetchedMessages));
      } else {
        setMessages(prev => [...fetchedMessages, ...prev]);
        setMessageOffset(prev => prev + fetchedMessages.length);
      }
      
      // Check if there are more messages to load
      setHasMoreMessages(fetchedMessages.length === limit);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load messages';
      setError(errorMessage);
    } finally {
      setMessagesLoading(false);
    }
  };

  const markChatAsRead = async (chatId: string) => {
    try {
      const clientId = getClientId();
      if (!clientId) return;

      // Get stored API key
      const storedApiKey = localStorage.getItem('apiKey');
      
      const response = await fetch(`${API_CONFIG.CHAT_BASE_URL}/chats/${clientId}/${chatId}/mark-read`, {
        method: 'PATCH',
        headers: {
          ...API_CONFIG.COMMON_HEADERS,
          'apiKey': storedApiKey || ''
        },
        body: JSON.stringify({ unreadCount: 0 })
      });

      if (response.ok) {
        const result = await response.json();
      }
    } catch (error) {
      // Silent error handling for marking as read
    }
  };

  // Use the socket hook WITHOUT auto QR requests for dashboard
  const { socket } = useSocket(getClientId(), {
    autoRequestQR: false,
    onChats: (chats) => {
      setChats(chats);
    },

    onChatUpdated: (chat) => {
      setChats(prev => {
        const filtered = prev.filter(c => c.id !== chat.id);
        const newChats = [chat, ...filtered];
        
        setSelectedChat(prevSelectedChat => {
          if (prevSelectedChat && prevSelectedChat.id === chat.id) {
            return chat;
          }
          return prevSelectedChat;
        });
        
        return newChats;
      });
    },

    onPresenceUpdate: (data) => {
      console.log('🔵 Presence update received:', data);
      setChats(prev => {
        const updated = prev.map(chat =>
          chat.id === data.id
            ? { ...chat, presence: data.state as any, lastSeen: data.lastSeen, updatedAt: data.updatedAt }
            : chat
        );
        console.log('🔵 Chats after presence update:', updated.find(c => c.id === data.id));
        return updated;
      });
    },

    onChatAssigned: async (data) => {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) return;

      try {
        const user = JSON.parse(storedUser);
        const currentUserAgentId = user.id || user._id;
        
        if (data.agentId === currentUserAgentId) {
          // Show notification about new chat assignment
          notificationService.testNotification('Chat Assignment', 'You have been assigned a new chat', data.chatId);

          // Refresh chats to get the new assignment
          await fetchChats();
        } else if (user.role === 'agent') {
          // If current user is agent and chat is transferred away from them, remove it
          setChats(prevChats => prevChats.filter(chat => chat.id !== data.chatId));
          
          if (selectedChatRef.current?.id === data.chatId) {
            setSelectedChat(null);
            setMessages([]);
          }
        }
      } catch (error) {
        // Silent error handling
      }
    },

    onNewMessage: ({ clientId: messageClientId, message }) => {
      const currentClientId = getClientId();
      
      // Log incoming WebSocket message for debugging
      console.log('📨 WebSocket message received:', {
        type: message.type,
        hasOrderInfo: !!message.orderInfo,
        messageData: message
      });
      
    // Always process messages if they belong to the current client OR currently selected chat
const currentSelectedChat = selectedChatRef.current;

// Helper to normalize chat IDs
const normalizeChatId = (id: string) => (id ? id.replace(/@c\.us$|@g\.us$/, '') : '');

// Determine chat ID - try chatId first, then from/to
let messageChatId = (message as any).chatId || (message.fromMe ? message.to : message.from);
const normalizedMessageChatId = normalizeChatId(messageChatId);
const normalizedSelectedId = normalizeChatId(currentSelectedChat?.id || '');

// ✅ Allow system / auto-reply messages for the currently opened chat
if (messageClientId === currentClientId || normalizedMessageChatId === normalizedSelectedId) {

        // Determine message body based on type
        let messageBody = message.body || message.text || '';
        
        switch (message.type) {
          case 'image':
            messageBody = messageBody || 'Image';
            break;
          case 'video':
            messageBody = messageBody || 'Video';
            break;
          case 'ptt':
            messageBody = messageBody || 'Voice message';
            break;
          case 'document':
            messageBody = messageBody || 'Document';
            break;
          case 'call_log':
            messageBody = messageBody || 'Call';
            break;
          case 'order':
            messageBody = ''; // Keep empty for orders so UI renders order component
            break;
          default:
            messageBody = messageBody || 'New message';
        }

        const newMessage: ChatMessage = {
          id: message.id || `${Date.now()}-${Math.random()}`,
          body: messageBody,
          fromMe: message.fromMe || false,
          timestamp: message.timestamp || Math.floor(Date.now() / 1000),
          type: message.type || 'chat',
          hasMedia: message.hasMedia || false,
          mediaUrl: message.mediaUrl,
          from: message.from,
          to: message.to,
          ack: message.ack || 1,
          orderInfo: message.orderInfo
        };

        // Log order messages for debugging
        if (message.type === 'order') {
          console.log('📦 WebSocket order message received:', {
            id: newMessage.id,
            hasOrderInfo: !!newMessage.orderInfo,
            orderInfo: newMessage.orderInfo
          });
        }

        // Helper to normalize chat IDs (remove @c.us or @g.us suffixes)
        const normalizeChatId = (id: string) => {
          if (!id) return id;
          return id.replace(/@c\.us$|@g\.us$/, '');
        };

        // Determine chat ID - try chatId field first, then derive from from/to
        let messageChatId = (message as any).chatId || (message.fromMe ? message.to : message.from);
        
        // Also check both from and to fields to handle flow messages
        const possibleChatIds = [
          messageChatId,
          message.from,
          message.to,
          normalizeChatId(messageChatId),
          normalizeChatId(message.from || ''),
          normalizeChatId(message.to || '')
        ].filter(Boolean);
        
        const currentSelectedChat = selectedChatRef.current;
        
        // Check if message belongs to currently selected chat
        const isMessageForSelectedChat = currentSelectedChat && possibleChatIds.some(id => {
          const normalizedId = normalizeChatId(id);
          const normalizedSelectedId = normalizeChatId(currentSelectedChat.id);
          return id === currentSelectedChat.id || normalizedId === normalizedSelectedId;
        });
        
        // Show notification for incoming messages (not sent by current user)
        if (!message.fromMe) {
          setChats(prevChats => {
            const targetChat = prevChats.find(chat => 
              possibleChatIds.some(id => {
                const normalizedId = normalizeChatId(id);
                const normalizedChatId = normalizeChatId(chat.id);
                return id === chat.id || normalizedId === normalizedChatId;
              })
            );
            
            if (targetChat) {
              const storedUser = localStorage.getItem('user');
              let shouldShowNotification = true;
              
              if (storedUser) {
                try {
                  const user = JSON.parse(storedUser);
                  if (user.role === 'agent') {
                    const currentUserAgentId = user.id || user._id;
                    shouldShowNotification = targetChat.agentId === currentUserAgentId;
                  }
                } catch (error) {
                  // Silent error handling
                }
              }

              if (shouldShowNotification) {
                notificationService.testNotification(targetChat.name || 'Unknown Contact', newMessage.body, targetChat.id);
              }
            }
            return prevChats;
          });
        }

        // Add message to selected chat if it matches
        if (isMessageForSelectedChat) {
          setMessages(prev => {
            // Check if message already exists
            const existingMessageIndex = prev.findIndex(msg => msg.id === newMessage.id);
            if (existingMessageIndex !== -1) {
              // If message exists, check if we need to update it
              const existingMessage = prev[existingMessageIndex];
              
              // Update if: order message with new orderInfo OR better ack status
              const shouldUpdate = 
                (message.type === 'order' && message.orderInfo && !existingMessage.orderInfo) ||
                ((newMessage.ack ?? 0) > (existingMessage.ack ?? 0));
              
              if (shouldUpdate) {
                const updatedMessages = [...prev];
                updatedMessages[existingMessageIndex] = {
                  ...existingMessage,
                  ...newMessage,
                  ack: Math.max(newMessage.ack ?? 0, existingMessage.ack ?? 0)
                };
                
                // Update cache
                const clientId = getClientId();
                if (clientId && currentSelectedChat) {
                  const cacheKey = `messages_${clientId}_${currentSelectedChat.id}`;
                  localStorage.setItem(cacheKey, JSON.stringify(updatedMessages));
                }
                
                return updatedMessages;
              }
              return prev;
            }

            // Check if this is a message we already added optimistically
            const existingOptimisticIndex = prev.findIndex(msg => 
              msg.fromMe && 
              msg.body === newMessage.body && 
              Math.abs(msg.timestamp - newMessage.timestamp) < 5 &&
              msg.id.startsWith('temp-')
            );
            
            let updatedMessages;
            if (existingOptimisticIndex !== -1) {
              // Replace optimistic message with real message
              updatedMessages = [...prev];
              updatedMessages[existingOptimisticIndex] = newMessage;
            } else {
              // Add new message
              updatedMessages = [...prev, newMessage];
            }
            
            // Update cache
            const clientId = getClientId();
            if (clientId && currentSelectedChat) {
              const cacheKey = `messages_${clientId}_${currentSelectedChat.id}`;
              localStorage.setItem(cacheKey, JSON.stringify(updatedMessages));
            }
            
            return updatedMessages;
          });
        }

        // Update chat list and move to top when new message arrives
        setChats(prevChats => {
          const updatedChats = prevChats.map(chat => {
            const isChatMatch = possibleChatIds.some(id => {
              const normalizedId = normalizeChatId(id);
              const normalizedChatId = normalizeChatId(chat.id);
              return id === chat.id || normalizedId === normalizedChatId;
            });

            if (isChatMatch) {
              return {
                ...chat,
                lastMessage: newMessage.body || chat.lastMessage,
                timestamp: newMessage.timestamp || chat.timestamp,
                unreadCount: isMessageForSelectedChat ? 
                  chat.unreadCount : (chat.unreadCount || 0) + 1
              };
            }
            return chat;
          });
          
          // Always move the updated chat to the top for any new message
          const targetChat = updatedChats.find(chat => 
            possibleChatIds.some(id => {
              const normalizedId = normalizeChatId(id);
              const normalizedChatId = normalizeChatId(chat.id);
              return id === chat.id || normalizedId === normalizedChatId;
            })
          );
          const otherChats = updatedChats.filter(chat => 
            !possibleChatIds.some(id => {
              const normalizedId = normalizeChatId(id);
              const normalizedChatId = normalizeChatId(chat.id);
              return id === chat.id || normalizedId === normalizedChatId;
            })
          );
          
          // Update cache with reordered chats
          const reorderedChats = targetChat ? [targetChat, ...otherChats] : updatedChats;
          const clientId = getClientId();
          if (clientId) {
            const cacheKey = `chats_${clientId}`;
            localStorage.setItem(cacheKey, JSON.stringify(reorderedChats));
          }
          
          return reorderedChats;
        });
      }
    },

    onMessageAck: ({ id, ack }) => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === id ? { ...msg, ack } : msg
        )
      );
    }
  });

  const selectChat = useCallback(async (chat: ChatContact | null) => {
    setSelectedChat(chat);
    setMessages([]);
    setMessageOffset(0);
    setHasMoreMessages(true);
    
    if (chat) {
      // Store active chat for global handover button
      localStorage.setItem('activeChat', JSON.stringify(chat));
      
      await fetchChatMessages(chat.id, 0);
      await markChatAsRead(chat.id);
      
      setChats(prev => 
        prev.map(c => 
          c.id === chat.id ? { ...c, unreadCount: 0 } : c
        )
      );
    } else {
      // Remove active chat when deselecting
      localStorage.removeItem('activeChat');
    }
  }, []);

  const loadMoreMessages = useCallback(async (chatId: string) => {
    if (messagesLoading || !hasMoreMessages) return;
    await fetchChatMessages(chatId, messageOffset);
  }, [messageOffset, messagesLoading, hasMoreMessages]);

  const sendMessage = useCallback(async (payload: Partial<SendMessagePayload>) => {
    const clientId = getClientId();
    if (!clientId || !selectedChat) {
      throw new Error('No client ID or selected chat available');
    }

    const messagePayload: SendMessagePayload = {
      clientId,
      to: selectedChat.id,
      type: 'message',
      ...payload
    };

    // Create optimistic message to show immediately
    const optimisticMessage: ChatMessage = {
      id: `temp-${Date.now()}-${Math.random()}`,
      body: payload.message || '',
      fromMe: true,
      timestamp: Math.floor(Date.now() / 1000),
      type: payload.type || 'message',
      hasMedia: Boolean(payload.mediaUrl),
      mediaUrl: payload.mediaUrl,
      from: undefined, // Will be set by server
      to: selectedChat.id,
      ack: 0 // Pending
    };

    // Add message to UI immediately
    setMessages(prev => [...prev, optimisticMessage]);

    // Update chat list with latest message and move to top
    setChats(prevChats => {
      const updatedChats = prevChats.map(chat => 
        chat.id === selectedChat.id ? {
          ...chat,
          lastMessage: optimisticMessage.body || chat.lastMessage,
          timestamp: optimisticMessage.timestamp
        } : chat
      );
      
      // Move the updated chat to the top
      const targetChat = updatedChats.find(chat => chat.id === selectedChat.id);
      const otherChats = updatedChats.filter(chat => chat.id !== selectedChat.id);
      
      return targetChat ? [targetChat, ...otherChats] : updatedChats;
    });

    try {
      const result = await messageSendService.sendMessage(messagePayload);
      
      // Update the optimistic message with the real message ID and ack status when available
      if (result.messageId) {
        setMessages(prev => 
          prev.map(msg => 
            msg.id === optimisticMessage.id ? 
              { ...msg, id: result.messageId, ack: 1 } : msg
          )
        );
      }
      
      return result;
    } catch (error) {
      // Remove the optimistic message on error
      setMessages(prev => 
        prev.filter(msg => msg.id !== optimisticMessage.id)
      );
      
      throw error;
    }
  }, [selectedChat]);

  const refetchChats = useCallback(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    fetchChats();
  }, []);

  return {
    chats,
    selectedChat,
    messages,
    loading,
    error,
    messagesLoading,
    hasMoreMessages,
    sessionExpired,
    selectChat,
    loadMoreMessages,
    refetchChats,
    sendMessage
  };
};