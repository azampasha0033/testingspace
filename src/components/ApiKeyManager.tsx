import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Copy, RefreshCw, Key, User, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_CONFIG } from "@/config/api";
import { apiKeyService } from "@/services/apiKeyService";

export const ApiKeyManager = () => {
  const { toast } = useToast();
  const [apiKey, setApiKey] = useState("");
  const [clientId, setClientId] = useState("");
  const [userId, setUserId] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    // Get user data from localStorage to extract both clientId and _id
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setClientId(user.clientId || "");
      setUserId(user._id || ""); // Use _id for API key operations
    }

    // Get stored API key if available
    const storedApiKey = localStorage.getItem("apiKey");
    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
  }, []);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const regenerateApiKey = async () => {
    if (!userId || !apiKey) {
      toast({
        title: "Error",
        description: "User ID or current API key not found",
        variant: "destructive",
      });
      return;
    }

    setIsRegenerating(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/otp/regenerate-api-key`, {
        method: "POST",
        headers: API_CONFIG.COMMON_HEADERS,
        body: JSON.stringify({
          clientId: userId,
          apiKey,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const newKey = data.newApiKey || data.apiKey;
        if (newKey) {
          setApiKey(newKey);
          // Update the cached API key service
          apiKeyService.setCachedApiKey(userId, newKey);
          toast({
            title: "Success",
            description: "API key regenerated successfully",
          });
        } else {
          throw new Error("New API key not found in response");
        }
      } else {
        throw new Error(data.error || "Failed to regenerate API key");
      }
    } catch (error) {
      console.error("Error regenerating API key:", error);
      toast({
        title: "Error",
        description: "Failed to regenerate API key",
        variant: "destructive",
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 bg-dashboard-bg min-h-screen">
      {/* Responsive Header */}
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold">API Keys</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Manage your API credentials for integration</p>
      </div>

      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Client ID Section - Responsive */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-2">
              <User className="w-5 h-5 text-primary flex-shrink-0" />
              <CardTitle className="text-lg sm:text-xl">Client ID</CardTitle>
            </div>
            <CardDescription className="text-sm">
              Your unique client identifier used for all API requests
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="userId" className="text-sm font-medium">
                Client ID
              </Label>
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                <Input
                  id="userId"
                  value={userId}
                  readOnly
                  className="font-mono bg-muted text-xs sm:text-sm flex-1"
                  placeholder={!userId ? "No Client ID found" : undefined}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(userId, "Client ID")}
                  disabled={!userId}
                  className="w-full sm:w-auto"
                >
                  <Copy className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Copy</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Key Section - Responsive */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-2">
              <Key className="w-5 h-5 text-primary flex-shrink-0" />
              <CardTitle className="text-lg sm:text-xl">API Key</CardTitle>
            </div>
            <CardDescription className="text-sm">
              Your secret API key for authentication. Keep this secure and never share it publicly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey" className="text-sm font-medium">
                API Key
              </Label>
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                <div className="relative flex-1">
                  <Input
                    id="apiKey"
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    readOnly
                    className="font-mono bg-muted pr-10 text-xs sm:text-sm"
                    placeholder={
                      !apiKey ? "No API key found" : showApiKey ? apiKey : "••••••••••••••••••••••••••••••••"
                    }
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => setShowApiKey(!showApiKey)}
                    disabled={!apiKey}
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(apiKey, "API Key")}
                  disabled={!apiKey}
                  className="w-full sm:w-auto"
                >
                  <Copy className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Copy</span>
                </Button>
              </div>
            </div>

            {/* Action Buttons - Responsive Stack */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-2">
              <Button
                variant="destructive"
                onClick={regenerateApiKey}
                disabled={isRegenerating || !apiKey}
                className="w-full sm:w-auto"
              >
                {isRegenerating ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Regenerate API Key
              </Button>

              <Button variant="outline" asChild className="w-full sm:w-auto">
                <a href="/api-docs" target="_blank" rel="noopener noreferrer">
                  View API Documentation
                </a>
              </Button>
            </div>

            {/* Warning Box - Responsive */}
            <div className="p-3 sm:p-4 bg-warning/10 border border-warning/20 rounded-md">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-warning-foreground mt-0.5 flex-shrink-0" />
                <div className="text-xs sm:text-sm text-black">
                  <p className="font-medium mb-1">Important Notes:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Regenerating your API key will invalidate the current key</li>
                    <li>• Make sure to update all your applications with the new key</li>
                    <li>• The new API key will be automatically updated in this field after regeneration</li>
                    <li>• Keep your API key secure and never share it publicly</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
