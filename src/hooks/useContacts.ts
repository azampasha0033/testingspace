
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getClientIdByRole } from '@/utils/roleUtils';
import { API_CONFIG } from '@/config/api';

interface Contact {
  id: string;
  name: string;
  phone: string;
  lastMessage?: string;
  timestamp?: number;
  unreadCount?: number;
  profilePicUrl?: string;
  agentId?: string;
  status?: string;
}

const getClientId = () => {
  const storedUser = localStorage.getItem('user');
  if (!storedUser) return null;
  try {
    const user = JSON.parse(storedUser);
    return getClientIdByRole(user);
  } catch {
    return null;
  }
};

// Helper to clean display names (remove @c.us suffix)
const cleanDisplayName = (name: string): string => {
  return name.replace(/@c\.us$/i, '');
};

// Helper to check if contact should be hidden (@g.us groups)
const shouldHideContact = (contactId: string): boolean => {
  return contactId.endsWith('@g.us');
};

export const useContacts = () => {
  const clientId = getClientId();

  const {
    data: contacts = [],
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['contacts', clientId],
    queryFn: async () => {
      if (!clientId) throw new Error('No client ID found');
      
      // Load from localStorage first
      const cacheKey = `contacts_${clientId}`;
      const cachedData = localStorage.getItem(cacheKey);
      
      // Get stored API key
      const storedApiKey = localStorage.getItem('apiKey');
      
      const response = await fetch(`${API_CONFIG.CHAT_BASE_URL}/chats/${clientId}`, {
        headers: {
          ...API_CONFIG.COMMON_HEADERS,
          'apiKey': storedApiKey || ''
        }
      });

      if (!response.ok) {
        // Return cached data if API fails
        if (cachedData) {
          try {
            return JSON.parse(cachedData);
          } catch (e) {
            console.error('Failed to parse cached contacts:', e);
          }
        }
        throw new Error('Failed to fetch contacts');
      }

      const data = await response.json();
      const chatsArray = data.chats || data;
      
      if (Array.isArray(chatsArray)) {
        // Filter out groups and only include individual contacts
        let contacts = chatsArray
          .filter((chat: any) => {
            const chatId = chat.id || chat.chatId || chat.phone;
            // Hide groups (@g.us) and filter isGroup property
            return !chat.isGroup && !shouldHideContact(chatId);
          })
          .map((chat: any) => {
            const chatId = chat.id || chat.chatId || chat.phone;
            // Priority: savedName -> pushname -> notifyName -> name -> contact?.name -> number -> phone -> 'Unknown'
            const rawName = chat.savedName || chat.pushname || chat.notifyName || chat.name || chat.contact?.name || chat.number || chat.phone || 'Unknown';
            const rawPhone = chat.phone || chat.contact?.phone || chat.number || chat.id || '';
            
            return {
              id: chatId,
              name: cleanDisplayName(rawName),
              phone: cleanDisplayName(rawPhone),
              lastMessage: chat.lastMessage?.body || chat.lastMessage || 'No messages',
              timestamp: chat.lastMessage?.timestamp || chat.timestamp || Date.now(),
              unreadCount: chat.unreadCount || 0,
              profilePicUrl: chat.profilePicUrl || chat.contact?.profilePicUrl,
              agentId: chat.agentId,
              status: chat.status
            };
          });

        // Merge with cached data if available
        if (cachedData) {
          try {
            const cached = JSON.parse(cachedData);
            const contactsMap = new Map(contacts.map(contact => [contact.id, contact]));
            
            // Update existing and add new
            const merged = cached.map((contact: Contact) => contactsMap.get(contact.id) || contact);
            
            // Add new contacts not in cache
            contacts.forEach(contact => {
              if (!cached.some((c: Contact) => c.id === contact.id)) {
                merged.push(contact);
              }
            });
            
            contacts = merged;
          } catch (e) {
            console.error('Failed to merge with cached contacts:', e);
          }
        }

        // Filter contacts for agents - only show contacts assigned to them
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try {
            const user = JSON.parse(storedUser);
            // If user is an agent, filter contacts by agentId
            if (user?.role === 'agent' && user?._id) {
              contacts = contacts.filter(contact => contact.agentId === user._id);
            }
          } catch (parseError) {
            
          }
        }

        // Save to localStorage
        localStorage.setItem(cacheKey, JSON.stringify(contacts));

        return contacts;
      }

      return [];
    },
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    placeholderData: (previousData) => {
      // Show cached data while refetching
      if (!previousData && clientId) {
        const cacheKey = `contacts_${clientId}`;
        const cachedData = localStorage.getItem(cacheKey);
        if (cachedData) {
          try {
            return JSON.parse(cachedData);
          } catch (e) {
            return previousData;
          }
        }
      }
      return previousData;
    }
  });

  return {
    contacts,
    loading,
    error: error?.message || null,
    refetch,
  };
};
