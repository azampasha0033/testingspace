import { useState, useEffect } from "react";
import {
  shopifyConfigService,
  ShopifyConfig,
  AddShopifyConfigPayload,
  UpdateShopifyConfigPayload,
} from "@/services/shopifyConfigService";
import { useToast } from "@/hooks/use-toast";

export const useShopifyConfig = (clientId: string) => {
  const [configs, setConfigs] = useState<ShopifyConfig[]>([]);
  const [activeConfig, setActiveConfig] = useState<ShopifyConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchConfigs = async () => {
    if (!clientId) {
      console.warn("⚠️ fetchConfigs: No clientId provided");
      return;
    }
    
    console.log("📥 Fetching configs for clientId:", clientId);
    setLoading(true);
    try {
      const data = await shopifyConfigService.getAllConfigs(clientId);
      console.log("✅ Configs fetched:", data);
      setConfigs(data);
    } catch (error) {
      console.error("❌ Failed to fetch configs:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to fetch Shopify configs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveConfig = async () => {
    if (!clientId) return;
    
    try {
      const data = await shopifyConfigService.getActiveConfig(clientId);
      setActiveConfig(data);
    } catch (error) {
      console.error("Failed to fetch active config:", error);
    }
  };

  const addConfig = async (payload: AddShopifyConfigPayload) => {
    console.log("➕ Adding config with clientId:", clientId);
    
    if (!clientId) {
      console.error("❌ No clientId available for addConfig");
      toast({
        title: "Error",
        description: "Client ID is required. Please ensure you're logged in.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      console.log("🚀 Calling shopifyConfigService.addConfig...");
      await shopifyConfigService.addConfig(clientId, payload);
      console.log("✅ Config added successfully");
      toast({
        title: "Success",
        description: "Shopify config added successfully",
      });
      await fetchConfigs();
      await fetchActiveConfig();
    } catch (error) {
      console.error("❌ Failed to add config:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to add config",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = async (
    configId: string,
    payload: UpdateShopifyConfigPayload
  ) => {
    if (!clientId) {
      toast({
        title: "Error",
        description: "Client ID is required",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await shopifyConfigService.updateConfig(clientId, configId, payload);
      toast({
        title: "Success",
        description: "Shopify config updated successfully",
      });
      await fetchConfigs();
      await fetchActiveConfig();
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update config",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteConfig = async (configId: string) => {
    if (!clientId) {
      toast({
        title: "Error",
        description: "Client ID is required",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await shopifyConfigService.deleteConfig(clientId, configId);
      toast({
        title: "Success",
        description: "Shopify config deleted successfully",
      });
      await fetchConfigs();
      await fetchActiveConfig();
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete config",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
    fetchActiveConfig();
  }, [clientId]);

  return {
    configs,
    activeConfig,
    loading,
    addConfig,
    updateConfig,
    deleteConfig,
    refreshConfigs: fetchConfigs,
  };
};
