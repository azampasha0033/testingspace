import { API_CONFIG } from '@/config/api';
import { authService } from '@/services/authService';
import { apiKeyService } from './apiKeyService';
import { getClientIdByRole } from '@/utils/roleUtils';

export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, any>;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  data?: Record<string, any>;
  sourceHandle?: string | null;
  targetHandle?: string | null;
}

export interface Flow {
  _id?: string;
  clientId: string;
  name: string;
  status?: 'active' | 'draft';
  flowtype?: "orderflow" | "support" | "general" | string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  isActive?: boolean; // Kept for backward compatibility
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateFlowPayload {
  clientId: string;
  name: string;
  status?: 'active' | 'draft';
  flowtype?: "orderflow" | "support" | "general" | string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  isActive?: boolean;
}

export interface UpdateFlowPayload {
  clientId: string;
  name: string;
  status?: 'active' | 'draft';
  flowtype?: "orderflow" | "support" | "general" | string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  isActive?: boolean;
}

export interface UpdateNodesPayload {
  clientId: string;
  nodes: FlowNode[];
}

export interface UpdateEdgesPayload {
  clientId: string;
  edges: FlowEdge[];
}

// Helper function to get standardized clientId using role-based logic
const getClientId = () => {
  const storedUser = localStorage.getItem('user');
  if (!storedUser) return null;
  
  try {
    const user = JSON.parse(storedUser);
    return getClientIdByRole(user);
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

export const flowService = {
  async createFlow(payload: CreateFlowPayload): Promise<Flow> {
    try {
      const clientId = getClientId();
      if (!clientId) {
        throw new Error('Client ID not found. Please login again.');
      }

      const apiKey = await apiKeyService.getApiKey(clientId);
      if (!apiKey) {
        throw new Error('Failed to get API key. Please login again.');
      }

      //console.log('Creating flow with payload:', payload);

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/flows`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ 
          ...payload, 
          clientId,
          isActive: payload.isActive || false 
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Create flow error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const createdFlow = await response.json();
      //console.log('Flow created successfully:', createdFlow);
      return createdFlow;
    } catch (error) {
      console.error('Error creating flow:', error);
      throw error;
    }
  },

  async updateFlow(flowId: string, payload: UpdateFlowPayload): Promise<Flow> {
    try {
      const clientId = getClientId();
      if (!clientId) {
        throw new Error('Client ID not found. Please login again.');
      }

      const apiKey = await apiKeyService.getApiKey(clientId);
      if (!apiKey) {
        throw new Error('Failed to get API key. Please login again.');
      }

      //console.log('Updating flow with payload:', payload);

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/flows/${flowId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ 
          ...payload, 
          clientId,
          isActive: payload.isActive !== undefined ? payload.isActive : false
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Update flow error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedFlow = await response.json();
      //console.log('Flow updated successfully:', updatedFlow);
      return updatedFlow;
    } catch (error) {
      console.error('Error updating flow:', error);
      throw error;
    }
  },

  async toggleFlowActive(flowId: string, isActive: boolean): Promise<Flow> {
    try {
      const clientId = getClientId();
      if (!clientId) {
        throw new Error('Client ID not found. Please login again.');
      }

      const apiKey = await apiKeyService.getApiKey(clientId);
      if (!apiKey) {
        throw new Error('Failed to get API key. Please login again.');
      }

      //console.log('Toggling flow active status:', { flowId, isActive });

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/flows/${flowId}/toggle-active`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ 
          clientId,
          isActive
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Toggle active error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedFlow = await response.json();
      //console.log('Flow active status toggled successfully:', updatedFlow);
      return updatedFlow;
    } catch (error) {
      console.error('Error toggling flow active status:', error);
      throw error;
    }
  },

  async getFlows(): Promise<Flow[]> {
    try {
      const clientId = getClientId();
      if (!clientId) {
        throw new Error('Client ID not found. Please login again.');
      }

      const apiKey = await apiKeyService.getApiKey(clientId);
      if (!apiKey) {
        throw new Error('Failed to get API key. Please login again.');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/flows?clientId=${clientId}`, {
        method: 'GET',
        headers: {
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const flows = await response.json();
      //console.log('Flows fetched successfully:', flows);
      return flows;
    } catch (error) {
      console.error('Error fetching flows:', error);
      throw error;
    }
  },

  async getFlow(flowId: string): Promise<Flow> {
    try {
      const clientId = getClientId();
      if (!clientId) {
        throw new Error('Client ID not found. Please login again.');
      }

      const apiKey = await apiKeyService.getApiKey(clientId);
      if (!apiKey) {
        throw new Error('Failed to get API key. Please login again.');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/flows/${flowId}?clientId=${clientId}`, {
        method: 'GET',
        headers: {
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching flow:', error);
      throw error;
    }
  },

  async updateFlowNodes(flowId: string, payload: UpdateNodesPayload): Promise<Flow> {
    try {
      const clientId = getClientId();
      if (!clientId) {
        throw new Error('Client ID not found. Please login again.');
      }

      const apiKey = await apiKeyService.getApiKey(clientId);
      if (!apiKey) {
        throw new Error('Failed to get API key. Please login again.');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/flows/${flowId}/nodes`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ ...payload, clientId })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating flow nodes:', error);
      throw error;
    }
  },

  async updateFlowEdges(flowId: string, payload: UpdateEdgesPayload): Promise<Flow> {
    try {
      const clientId = getClientId();
      if (!clientId) {
        throw new Error('Client ID not found. Please login again.');
      }

      const apiKey = await apiKeyService.getApiKey(clientId);
      if (!apiKey) {
        throw new Error('Failed to get API key. Please login again.');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/flows/${flowId}/edges`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ ...payload, clientId })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating flow edges:', error);
      throw error;
    }
  },

  async deleteFlow(flowId: string): Promise<void> {
    try {
      const clientId = getClientId();
      if (!clientId) {
        throw new Error('Client ID not found. Please login again.');
      }

      const apiKey = await apiKeyService.getApiKey(clientId);
      if (!apiKey) {
        throw new Error('Failed to get API key. Please login again.');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/flows/${flowId}?clientId=${clientId}`, {
        method: 'DELETE',
        headers: {
          'X-API-KEY': apiKey,
          'ngrok-skip-browser-warning': 'true'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting flow:', error);
      throw error;
    }
  }
};
