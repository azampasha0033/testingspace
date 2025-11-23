
import { API_CONFIG } from '@/config/api';
import { getClientIdByRole } from '@/utils/roleUtils';

export interface Tag {
  _id: string;
  clientId: string;
  name: string;
  createdAt: string;
}

export interface Template {
  _id: string;
  clientId: string;
  name: string;
  body: string;
  tags?: Tag[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTemplatePayload {
  name: string;
  body: string;
}

export interface UpdateTemplatePayload {
  name: string;
  body: string;
}

export interface CreateTagPayload {
  name: string;
}

export interface UpdateTagPayload {
  name: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('jwt');
  return {
    ...API_CONFIG.COMMON_HEADERS,
    'Authorization': `Bearer ${token}`
  };
};

const getClientId = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return getClientIdByRole(user) || localStorage.getItem('user_id') || 'default';
};

export const templatesService = {
  // Template operations
  async getTemplates(): Promise<Template[]> {
    const clientId = getClientId();
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/templates?clientId=${clientId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch templates');
    }

    return response.json();
  },

  async createTemplate(payload: CreateTemplatePayload): Promise<Template> {
    const clientId = getClientId();
    
    const requestPayload = {
      clientId,
      name: payload.name,
      body: payload.body
    };

    const response = await fetch(`${API_CONFIG.BASE_URL}/api/templates`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      throw new Error('Failed to create template');
    }

    return response.json();
  },

  async updateTemplate(templateId: string, payload: UpdateTemplatePayload): Promise<Template> {
    const clientId = getClientId();
    
    const requestPayload = {
      clientId,
      name: payload.name,
      body: payload.body
    };

    const response = await fetch(`${API_CONFIG.BASE_URL}/api/templates/${templateId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      throw new Error('Failed to update template');
    }

    return response.json();
  },

  async deleteTemplate(templateId: string): Promise<{ success: boolean; message: string }> {
    const clientId = getClientId();
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/templates/${templateId}?clientId=${clientId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to delete template');
    }

    return response.json();
  },

  // Tag operations
  async getTags(): Promise<Tag[]> {
    const clientId = getClientId();
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/tags?clientId=${clientId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch tags');
    }

    return response.json();
  },

  async createTag(payload: CreateTagPayload): Promise<Tag> {
    const clientId = getClientId();
    
    const requestPayload = {
      clientId,
      name: payload.name
    };

    const response = await fetch(`${API_CONFIG.BASE_URL}/api/tags`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      throw new Error('Failed to create tag');
    }

    return response.json();
  },

  async updateTag(tagId: string, payload: UpdateTagPayload): Promise<Tag> {
    const clientId = getClientId();
    
    const requestPayload = {
      clientId,
      name: payload.name
    };

    const response = await fetch(`${API_CONFIG.BASE_URL}/api/tags/${tagId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      throw new Error('Failed to update tag');
    }

    return response.json();
  },

  async deleteTag(tagId: string): Promise<{ success: boolean; message: string }> {
    const clientId = getClientId();
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/tags/${tagId}?clientId=${clientId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to delete tag');
    }

    return response.json();
  },

  // Template-Tag association operations
  async assignTagToTemplate(templateId: string, tagId: string): Promise<Template> {
    const clientId = getClientId();
    
    const requestPayload = {
      clientId
    };

    const response = await fetch(`${API_CONFIG.BASE_URL}/api/templates/${templateId}/tags/${tagId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      throw new Error('Failed to assign tag to template');
    }

    return response.json();
  },

  async removeTagFromTemplate(templateId: string, tagId: string): Promise<Template> {
    const clientId = getClientId();
    
    const requestPayload = {
      clientId
    };

    const response = await fetch(`${API_CONFIG.BASE_URL}/api/templates/${templateId}/tags/${tagId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
      body: JSON.stringify(requestPayload)
    });

    if (!response.ok) {
      throw new Error('Failed to remove tag from template');
    }

    return response.json();
  }
};
