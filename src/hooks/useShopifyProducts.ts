import { useState, useEffect, useCallback } from "react";
import { shopifyProductService, ShopifyProduct } from "@/services/shopifyProductService";
import { useToast } from "@/hooks/use-toast";

export const useShopifyProducts = (clientId: string | null) => {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  const fetchProducts = useCallback(async () => {
    if (!clientId) {
      console.log("⚠️ No clientId provided, skipping fetch");
      return;
    }

    setLoading(true);
    try {
      const data = await shopifyProductService.getProducts(clientId);
      setProducts(data);
      console.log("✅ Products loaded:", data.length);
    } catch (error) {
      console.error("❌ Error fetching products:", error);
      toast({
        title: "Error",
        description: "Failed to fetch products from database",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [clientId, toast]);

  const refreshFromShopify = useCallback(async () => {
    if (!clientId) {
      toast({
        title: "Error",
        description: "Client ID is required",
        variant: "destructive",
      });
      return;
    }

    setRefreshing(true);
    try {
      const data = await shopifyProductService.refreshProductsFromShopify(clientId);
      setProducts(data);
      toast({
        title: "Success",
        description: `Successfully synced ${data.length} products from Shopify`,
      });
      console.log("✅ Products refreshed from Shopify:", data.length);
    } catch (error) {
      console.error("❌ Error refreshing from Shopify:", error);
      toast({
        title: "Error",
        description: "Failed to refresh products from Shopify",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  }, [clientId, toast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    refreshing,
    fetchProducts,
    refreshFromShopify,
  };
};
