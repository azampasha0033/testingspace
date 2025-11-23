import { useState } from "react";
import { useShopifyConfig } from "@/hooks/useShopifyConfig";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Eye, EyeOff, ExternalLink, Copy } from "lucide-react";
import { ShopifyConfig } from "@/services/shopifyConfigService";
import { useToast } from "@/hooks/use-toast";
import { getCurrentClientId } from "@/utils/roleUtils";
import { API_CONFIG } from "@/config/api";

// Get clientId synchronously from localStorage using role-based utility
const getClientId = (): string => {
  const clientId = getCurrentClientId();
  console.log("🔍 ShopifySettings - Getting clientId:", { clientId });
  
  if (!clientId) {
    console.warn("⚠️ No clientId found in localStorage");
  }
  
  return clientId;
};

const ShopifySettings = () => {
  const { toast } = useToast();
  const clientId = getClientId();
  
  console.log("🔧 ShopifySettings Component Mounted", {
    clientId,
    hasClientId: !!clientId,
  });

  const { configs, activeConfig, loading, addConfig, updateConfig, deleteConfig, refreshConfigs } =
    useShopifyConfig(clientId);

  console.log("📊 ShopifySettings State:", {
    configsCount: configs.length,
    hasActiveConfig: !!activeConfig,
    loading,
    configs,
  });

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<ShopifyConfig | null>(null);

  const [showApiKey, setShowApiKey] = useState<Record<string, boolean>>({});
  const [showSecretKey, setShowSecretKey] = useState<Record<string, boolean>>({});
  const [showAccessToken, setShowAccessToken] = useState<Record<string, boolean>>({});

  const [newConfig, setNewConfig] = useState({
    apiKey: "",
    apiSecretKey: "",
    adminAccessToken: "",
    shopDomain: "",
    status: "active" as "active" | "inactive",
  });

  const [editForm, setEditForm] = useState({
    apiKey: "",
    apiSecretKey: "",
    adminAccessToken: "",
    shopDomain: "",
    status: "active" as "active" | "inactive",
  });

  const handleAdd = async () => {
    await addConfig(newConfig);
    setIsAddDialogOpen(false);
    setNewConfig({
      apiKey: "",
      apiSecretKey: "",
      adminAccessToken: "",
      shopDomain: "",
      status: "active",
    });
  };

  const handleEdit = async () => {
    if (!selectedConfig) return;
    await updateConfig(selectedConfig._id, editForm);
    setIsEditDialogOpen(false);
    setSelectedConfig(null);
  };

  const handleDelete = async () => {
    if (!selectedConfig) return;
    await deleteConfig(selectedConfig._id);
    setIsDeleteDialogOpen(false);
    setSelectedConfig(null);
  };

  const openEditDialog = (config: ShopifyConfig) => {
    setSelectedConfig(config);
    setEditForm({
      apiKey: config.apiKey,
      apiSecretKey: config.apiSecretKey,
      adminAccessToken: config.adminAccessToken,
      shopDomain: config.shopDomain,
      status: config.status,
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (config: ShopifyConfig) => {
    setSelectedConfig(config);
    setIsDeleteDialogOpen(true);
  };

  const toggleVisibility = (configId: string, field: 'apiKey' | 'secretKey' | 'accessToken') => {
    if (field === 'apiKey') {
      setShowApiKey(prev => ({ ...prev, [configId]: !prev[configId] }));
    } else if (field === 'secretKey') {
      setShowSecretKey(prev => ({ ...prev, [configId]: !prev[configId] }));
    } else {
      setShowAccessToken(prev => ({ ...prev, [configId]: !prev[configId] }));
    }
  };

  const maskValue = (value: string, show: boolean) => {
    return show ? value : '•'.repeat(Math.min(value.length, 20));
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
  };

  const getShopifyAdminUrl = (domain: string) => {
    const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    return `https://${cleanDomain}/admin`;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Shopify Integration</h1>
          <p className="text-muted-foreground mt-1">
            Manage your Shopify API configurations
          </p>
          {clientId && (
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              Client ID: {clientId}
            </p>
          )}
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button 
            variant="outline" 
            onClick={refreshConfigs} 
            disabled={loading}
            className="flex-1 sm:flex-none"
          >
            Refresh
          </Button>
          <Button 
            onClick={() => setIsAddDialogOpen(true)} 
            className="flex-1 sm:flex-none"
            disabled={!clientId}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Configuration
          </Button>
        </div>
      </div>

      {activeConfig && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Active Configuration
              <Badge variant="default">Active</Badge>
            </CardTitle>
            <CardDescription>
              Currently active Shopify integration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Shop Domain</Label>
              <div className="flex gap-2 items-center">
                <p className="font-mono text-sm flex-1">{activeConfig.shopDomain}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(activeConfig.shopDomain, "Shop domain")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(getShopifyAdminUrl(activeConfig.shopDomain), '_blank')}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">API Key</Label>
              <p className="font-mono text-sm">{maskValue(activeConfig.apiKey, showApiKey[activeConfig._id])}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {!clientId ? (
          <Card>
            <CardContent className="p-6">
              <p className="text-center text-destructive font-medium">
                ⚠️ Client ID not found. Please ensure you're logged in.
              </p>
            </CardContent>
          </Card>
        ) : loading && configs.length === 0 ? (
          <Card>
            <CardContent className="p-6">
              <p className="text-center text-muted-foreground">Loading configurations...</p>
            </CardContent>
          </Card>
        ) : configs.length === 0 ? (
          <Card>
            <CardContent className="p-6">
              <div className="text-center space-y-2">
                <p className="text-muted-foreground">
                  No Shopify configurations found. Add one to get started.
                </p>
                <p className="text-xs text-muted-foreground">
                  API: GET {API_CONFIG.CHAT_BASE_URL}/api/shopify-config/{clientId}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          configs.map((config) => (
            <Card key={config._id}>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">Configuration</CardTitle>
                    <Badge variant={config.status === "active" ? "default" : "secondary"}>
                      {config.status}
                    </Badge>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(config)}
                      className="flex-1 sm:flex-none"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => openDeleteDialog(config)}
                      className="flex-1 sm:flex-none"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Shop Domain</Label>
                  <div className="flex gap-2 items-center">
                    <p className="font-mono text-sm flex-1 break-all">{config.shopDomain}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(config.shopDomain, "Shop domain")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(getShopifyAdminUrl(config.shopDomain), '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">API Key</Label>
                  <div className="flex gap-2">
                    <p className="font-mono text-sm flex-1 break-all">
                      {maskValue(config.apiKey, showApiKey[config._id])}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleVisibility(config._id, 'apiKey')}
                    >
                      {showApiKey[config._id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">API Secret Key</Label>
                  <div className="flex gap-2">
                    <p className="font-mono text-sm flex-1 break-all">
                      {maskValue(config.apiSecretKey, showSecretKey[config._id])}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleVisibility(config._id, 'secretKey')}
                    >
                      {showSecretKey[config._id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Admin Access Token</Label>
                  <div className="flex gap-2">
                    <p className="font-mono text-sm flex-1 break-all">
                      {maskValue(config.adminAccessToken, showAccessToken[config._id])}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleVisibility(config._id, 'accessToken')}
                    >
                      {showAccessToken[config._id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Shopify Configuration</DialogTitle>
            <DialogDescription>
              Enter your Shopify API credentials
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key</Label>
              <Input
                id="apiKey"
                value={newConfig.apiKey}
                onChange={(e) =>
                  setNewConfig((prev) => ({ ...prev, apiKey: e.target.value }))
                }
                placeholder="Enter API key"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apiSecretKey">API Secret Key</Label>
              <Input
                id="apiSecretKey"
                type="password"
                value={newConfig.apiSecretKey}
                onChange={(e) =>
                  setNewConfig((prev) => ({ ...prev, apiSecretKey: e.target.value }))
                }
                placeholder="Enter API secret key"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="adminAccessToken">Admin Access Token</Label>
              <Input
                id="adminAccessToken"
                type="password"
                value={newConfig.adminAccessToken}
                onChange={(e) =>
                  setNewConfig((prev) => ({
                    ...prev,
                    adminAccessToken: e.target.value,
                  }))
                }
                placeholder="Enter admin access token"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shopDomain">Shop Domain</Label>
              <Input
                id="shopDomain"
                value={newConfig.shopDomain}
                onChange={(e) =>
                  setNewConfig((prev) => ({
                    ...prev,
                    shopDomain: e.target.value,
                  }))
                }
                placeholder="e.g., yourstore.myshopify.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={newConfig.status}
                onValueChange={(value: "active" | "inactive") =>
                  setNewConfig((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={loading}>
              Add Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Shopify Configuration</DialogTitle>
            <DialogDescription>
              Update your Shopify API credentials
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-apiKey">API Key</Label>
              <Input
                id="edit-apiKey"
                value={editForm.apiKey}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, apiKey: e.target.value }))
                }
                placeholder="Enter API key"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-apiSecretKey">API Secret Key</Label>
              <Input
                id="edit-apiSecretKey"
                type="password"
                value={editForm.apiSecretKey}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, apiSecretKey: e.target.value }))
                }
                placeholder="Enter API secret key"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-adminAccessToken">Admin Access Token</Label>
              <Input
                id="edit-adminAccessToken"
                type="password"
                value={editForm.adminAccessToken}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    adminAccessToken: e.target.value,
                  }))
                }
                placeholder="Enter admin access token"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-shopDomain">Shop Domain</Label>
              <Input
                id="edit-shopDomain"
                value={editForm.shopDomain}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    shopDomain: e.target.value,
                  }))
                }
                placeholder="e.g., yourstore.myshopify.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={editForm.status}
                onValueChange={(value: "active" | "inactive") =>
                  setEditForm((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEdit} disabled={loading}>
              Update Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Configuration</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this Shopify configuration? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ShopifySettings;
