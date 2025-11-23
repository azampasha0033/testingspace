import { API_CONFIG } from "@/config/api";

export interface Product {
  id: string;
  name: string;
  price: number;
  quantity?: number;
  currency: string;
  clientId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AddProductsPayload {
  clientId: string;
  products: Omit<Product, 'clientId' | 'createdAt' | 'updatedAt'>[];
}

export interface UpdateProductPayload {
  clientId: string;
  name?: string;
  price?: number;
  currency?: string;
}

class ProductService {
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem("jwt");
    const apiKey = localStorage.getItem("apiKey");
    
    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...API_CONFIG.COMMON_HEADERS,
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(apiKey && { apikey: apiKey }),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Request failed" }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async addProducts(clientId: string, products: Omit<Product, 'clientId' | 'createdAt' | 'updatedAt'>[]): Promise<{ success: boolean; products: Product[] }> {
    return this.makeRequest(`/api/products/${clientId}/add`, {
      method: "POST",
      body: JSON.stringify({ products }),
    });
  }

  async getProducts(clientId: string): Promise<Product[]> {
    const data = await this.makeRequest(`/api/products/${clientId}`);
    
    // Map backend response to frontend interface
    if (data.products && Array.isArray(data.products)) {
      return data.products.map((product: any) => ({
        id: product.productId,
        name: product.name,
        price: product.price,
        currency: product.currency,
        clientId: product.clientId,
        createdAt: product.createdFromOrder,
        updatedAt: product.lastOrderedAt,
      }));
    }
    
    return [];
  }

  async updateProduct(
    clientId: string,
    productId: string,
    updates: Omit<UpdateProductPayload, 'clientId'>
  ): Promise<{ success: boolean; product: Product }> {
    return this.makeRequest(`/api/products/${clientId}/update/${productId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
  }

  async deleteProduct(clientId: string, productId: string): Promise<{ success: boolean }> {
    return this.makeRequest(`/api/products/${clientId}/delete/${productId}`, {
      method: "DELETE",
    });
  }
}

export const productService = new ProductService();
