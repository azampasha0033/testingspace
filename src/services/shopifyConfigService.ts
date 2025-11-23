import { API_CONFIG } from "@/config/api";

export interface ShopifyConfig {
  _id: string;
  clientId: string;
  apiKey: string;
  apiSecretKey: string;
  adminAccessToken: string;
  shopDomain: string;
  status: "active" | "inactive";
  createdAt?: string;
  updatedAt?: string;
}

export interface AddShopifyConfigPayload {
  apiKey: string;
  apiSecretKey: string;
  adminAccessToken: string;
  shopDomain: string;
  status: "active" | "inactive";
}

export interface UpdateShopifyConfigPayload {
  apiKey?: string;
  apiSecretKey?: string;
  adminAccessToken?: string;
  shopDomain?: string;
  status?: "active" | "inactive";
}

const getApiKey = (): string => {
  return localStorage.getItem("apiKey") || "";
};

export const shopifyConfigService = {
  async addConfig(
    clientId: string,
    payload: AddShopifyConfigPayload
  ): Promise<ShopifyConfig> {
    const apiKey = getApiKey();
    const url = `${API_CONFIG.CHAT_BASE_URL}/api/shopify-config/${clientId}`;
    
    console.log("➕ Adding Shopify config:", {
      url,
      clientId,
      hasApiKey: !!apiKey,
      payload: { ...payload, apiSecretKey: "***", adminAccessToken: "***" }
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        ...API_CONFIG.COMMON_HEADERS,
        apikey: apiKey,
      },
      body: JSON.stringify(payload),
    });

    console.log("Response status:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("API Error:", error);
      throw new Error(error.message || "Failed to add Shopify config");
    }

    const result = await response.json();
    console.log("Config added successfully:", result);
    
    // Return the created config from result.data or result itself
    return result.data || result;
  },

  async getAllConfigs(clientId: string): Promise<ShopifyConfig[]> {
    const apiKey = getApiKey();
    const url = `${API_CONFIG.CHAT_BASE_URL}/api/shopify-config/${clientId}`;
    
    console.log("📥 Fetching all configs:", { url, clientId, hasApiKey: !!apiKey });

    const response = await fetch(url, {
      method: "GET",
      headers: {
        ...API_CONFIG.COMMON_HEADERS,
        apikey: apiKey,
      },
    });

    console.log("Response status:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("API Error:", error);
      throw new Error(error.message || "Failed to fetch Shopify configs");
    }

    const result = await response.json();
    console.log("API Response:", result);
    
    // API returns data in result.data array, not result.configs
    const configs = result.data || result.configs || [];
    console.log("Parsed configs:", configs);
    
    return configs;
  },

  async getActiveConfig(clientId: string): Promise<ShopifyConfig | null> {
    const apiKey = getApiKey();
    const url = `${API_CONFIG.CHAT_BASE_URL}/api/shopify-config/${clientId}/active`;
    
    console.log("📥 Fetching active config:", { url, clientId, hasApiKey: !!apiKey });

    const response = await fetch(url, {
      method: "GET",
      headers: {
        ...API_CONFIG.COMMON_HEADERS,
        apikey: apiKey,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("API Error:", error);
      throw new Error(error.message || "Failed to fetch active config");
    }

    const result = await response.json();
    console.log("Active config response:", result);
    
    // API might return data in result.data or result.config
    return result.data || result.config || null;
  },

  async getConfigById(
    clientId: string,
    configId: string
  ): Promise<ShopifyConfig> {
    const apiKey = getApiKey();
    const url = `${API_CONFIG.CHAT_BASE_URL}/api/shopify-config/${clientId}/${configId}`;
    
    console.log("📥 Fetching config by ID:", { url, clientId, configId, hasApiKey: !!apiKey });

    const response = await fetch(url, {
      method: "GET",
      headers: {
        ...API_CONFIG.COMMON_HEADERS,
        apikey: apiKey,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("API Error:", error);
      throw new Error(error.message || "Failed to fetch config");
    }

    const result = await response.json();
    console.log("Config fetched:", result);
    
    return result.data || result.config || result;
  },

  async updateConfig(
    clientId: string,
    configId: string,
    payload: UpdateShopifyConfigPayload
  ): Promise<ShopifyConfig> {
    const apiKey = getApiKey();
    const url = `${API_CONFIG.CHAT_BASE_URL}/api/shopify-config/${clientId}/${configId}`;
    
    console.log("✏️ Updating config:", {
      url,
      clientId,
      configId,
      hasApiKey: !!apiKey,
      payload: { ...payload, apiSecretKey: payload.apiSecretKey ? "***" : undefined, adminAccessToken: payload.adminAccessToken ? "***" : undefined }
    });

    const response = await fetch(url, {
      method: "PUT",
      headers: {
        ...API_CONFIG.COMMON_HEADERS,
        apikey: apiKey,
      },
      body: JSON.stringify(payload),
    });

    console.log("Response status:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("API Error:", error);
      throw new Error(error.message || "Failed to update config");
    }

    const result = await response.json();
    console.log("Config updated successfully:", result);
    
    return result.data || result;
  },

  async deleteConfig(clientId: string, configId: string): Promise<void> {
    const apiKey = getApiKey();
    const url = `${API_CONFIG.CHAT_BASE_URL}/api/shopify-config/${clientId}/${configId}`;
    
    console.log("🗑️ Deleting config:", { url, clientId, configId, hasApiKey: !!apiKey });

    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        ...API_CONFIG.COMMON_HEADERS,
        apikey: apiKey,
      },
    });

    console.log("Response status:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("API Error:", error);
      throw new Error(error.message || "Failed to delete config");
    }

    console.log("✅ Config deleted successfully");
  },
};
