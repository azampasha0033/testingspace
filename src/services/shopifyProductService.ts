import { API_CONFIG } from "@/config/api";

export interface ProductVariant {
  id: string;
  title: string;
  sku: string;
  availableForSale: boolean;
  price: string;
}

export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  status: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  variants: ProductVariant[];
}

export interface ProductsResponse {
  success: boolean;
  count: number;
  products: ShopifyProduct[];
}

class ShopifyProductService {
  private getHeaders() {
    const apiKey = localStorage.getItem("apiKey");
    return {
      ...API_CONFIG.COMMON_HEADERS,
      apikey: apiKey || "",
    };
  }

  async getProducts(clientId: string): Promise<ShopifyProduct[]> {
    console.log("📦 Fetching products from DB for clientId:", clientId);
    
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/api/shopify-products/${clientId}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ProductsResponse = await response.json();
      console.log("📦 Products fetched successfully:", result);
      
      return result.products || [];
    } catch (error) {
      console.error("❌ Error fetching products:", error);
      throw error;
    }
  }

  async refreshProductsFromShopify(clientId: string): Promise<ShopifyProduct[]> {
    console.log("🔄 Refreshing products from Shopify for clientId:", clientId);
    
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/api/shopify-products/fresh/${clientId}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ProductsResponse = await response.json();
      console.log("🔄 Products refreshed successfully:", result);
      
      return result.products || [];
    } catch (error) {
      console.error("❌ Error refreshing products:", error);
      throw error;
    }
  }
}

export const shopifyProductService = new ShopifyProductService();
