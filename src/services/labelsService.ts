
import { API_CONFIG } from '@/config/api';
import { getClientIdByRole } from '@/utils/roleUtils';

export interface Label {
  id: string;
  name: string;
  color: string | null;
}

export interface CreateLabelPayload {
  name: string;
  color: string;
}

export interface AssignLabelPayload {
  labelId: string;
}

const getAuthHeaders = () => {
  const apiKey = localStorage.getItem('apiKey');
  return {
    ...API_CONFIG.COMMON_HEADERS,
    'apiKey': apiKey || ''
  };
};

const getClientId = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return getClientIdByRole(user) || localStorage.getItem('user_id') || 'default';
};

export const labelsService = {
  // Get all labels for a client
  async getLabels(): Promise<Label[]> {
    const clientId = getClientId();
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/labels/${clientId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch labels');
    }

    const data = await response.json();
    return data.labels || [];
  },

  // Create a new label
  async createLabel(payload: CreateLabelPayload): Promise<Label> {
    const clientId = getClientId();
    
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/labels/${clientId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        name: payload.name,
        color: payload.color
      })
    });

    if (!response.ok) {
      throw new Error('Failed to create label');
    }

    const data = await response.json();
    return data.label;
  },

  // Delete a label
  async deleteLabel(labelId: string): Promise<{ message: string; deletedLabel: Label }> {
    const clientId = getClientId();
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/labels/${clientId}/${labelId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to delete label');
    }

    return response.json();
  },

  // Assign label to a chat
  async assignLabelToChat(chatId: string, labelId: string): Promise<void> {
    const clientId = getClientId();
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/labels/${clientId}/${chatId}/assign`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ labelId })
    });

    if (!response.ok) {
      throw new Error('Failed to assign label to chat');
    }
  },

  // Remove label from a chat
  async removeLabelFromChat(chatId: string, labelId: string): Promise<{ message: string; chatId: string; remainingLabels: Label[] }> {
    const clientId = getClientId();
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/labels/${clientId}/${chatId}/${labelId}/remove`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to remove label from chat');
    }

    return response.json();
  }
};
