import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  LayoutDashboard,
  MessageSquare,
  Send,
  FileText,
  Zap,
  BarChart3,
  Users,
  Tag,
  CreditCard,
  Settings,
  Key,
  LogOut,
  Menu,
  X,
  UserCheck,
  UserCog,
  BookOpen,
  MessagesSquare,
  Ban,
  ShoppingCart,
  Package,
  Store,
  ChevronDown,
  Users2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { checkUserSubscriptionStatus } from "@/utils/subscriptionUtils";
import { API_CONFIG } from "@/config/api";
import { useToast } from "@/hooks/use-toast";

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onLogout: () => void;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "inbox", label: "Inbox", icon: MessageSquare },
  { id: "campaigns", label: "Campaigns", icon: Send, ownerOnly: true },
  { id: "templates", label: "Templates", icon: FileText },
  { id: "automation", label: "Automation", icon: Zap },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "agents", label: "Agents", icon: UserCheck },
  { id: "labels", label: "Labels", icon: Tag },
  { id: "restrict-flow", label: "Restrict Flow", icon: Ban },
  { id: "blogs", label: "Blogs", icon: BookOpen, ownerOnly: true },
  { id: "comments", label: "Comments", icon: MessagesSquare, ownerOnly: true },
  { id: "subscription", label: "Subscription", icon: CreditCard },
  { id: "apikeys", label: "API Keys", icon: Key },
  { id: "settings", label: "Settings", icon: Settings },
];

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onLogout }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [shopifyOpen, setShopifyOpen] = useState(false);
  const [customersOpen, setCustomersOpen] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState({
    hasSubscription: false,
    planName: "Free",
  });

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAgent = user?.role === "agent";
  const isAdmin = user?.role !== "agent";
  const permissions = user?.permissions || {};

  // Get active chat from localStorage (set by Inbox component)
  const [activeChat, setActiveChat] = useState<any>(null);

  useEffect(() => {
    const checkActiveChat = () => {
      const chat = localStorage.getItem("activeChat");
      if (chat) {
        setActiveChat(JSON.parse(chat));
      } else {
        setActiveChat(null);
      }
    };
    
    checkActiveChat();
    const interval = setInterval(checkActiveChat, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChatHandover = async () => {
    if (!activeChat) {
      toast({
        title: "No Active Chat",
        description: "Please select a chat from the Inbox first.",
        variant: "destructive",
      });
      return;
    }

    try {
      const token = localStorage.getItem("jwt");
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/api/chats/${activeChat.id}/assign`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          body: JSON.stringify({
            clientId: user.clientId || user._id,
            assignToAdmin: true,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to hand over chat");
      }

      toast({
        title: "Chat Handed Over",
        description: `Chat with ${activeChat.name} has been handed over successfully.`,
      });
    } catch (error) {
      console.error("Error handing over chat:", error);
      toast({
        title: "Handover Failed",
        description: error instanceof Error ? error.message : "Failed to hand over chat",
        variant: "destructive",
      });
    }
  };

  // Filter menu items based on user permissions for agents
  const getFilteredMenuItems = () => {
    const isOwner = !user?.role || user?.role === 'owner'; // Owner if no role or explicitly 'owner'
    
    return menuItems.filter((item) => {
      // Filter owner-only items
      if (item.ownerOnly && !isOwner) {
        return false;
      }

      // For agents, check specific permissions
      if (isAgent) {
        switch (item.id) {
          case "dashboard":
            return true; // Always show dashboard
          case "inbox":
            return permissions.inbox;
          case "campaigns":
            return permissions.campaign || permissions.createcampaign;
          case "templates":
            return (
              permissions.templates ||
              permissions.createtemplates ||
              permissions.updatetemplates ||
              permissions.deletetemplates
            );
          case "automation":
            return permissions.automation || permissions.flowlist || permissions.createflow || permissions.updateflow;
          case "analytics":
            return permissions.analytics;
          case "contacts":
            return permissions.contacts;
          case "products":
            return permissions.products || true; // Show products for all agents
          case "orders":
            return permissions.orders || true; // Show orders for all agents for now
          case "agents":
            return permissions.agents || permissions.addagents || permissions.updateagents || permissions.deleteagents;
          case "labels":
            return permissions.labels || permissions.addlabels || permissions.updatelabels || permissions.deletelabels;
          case "restrict-flow":
            return permissions.restrictedNumbers || permissions.addrestrictednumbers || permissions.deleterestrictednumbers;
          case "subscription":
            return permissions.subscription;
          case "apikeys":
            return permissions.APIKEY;
          case "settings":
            return true; // Always show settings
          default:
            return false;
        }
      }

      // Non-agents see all non-owner-only items
      return true;
    });
  };

  const filteredMenuItems = getFilteredMenuItems();

  // Check subscription status on component mount (simplified)
  useEffect(() => {
    const checkSubscription = async () => {
      try {
        const result = await checkUserSubscriptionStatus(user._id || user.id);

        if (result.hasSubscription && result.subscription) {
          setSubscriptionData({
            hasSubscription: true,
            planName: result.subscription.planName || result.subscription.plan?.name || "Pro",
          });
        } else {
          setSubscriptionData({
            hasSubscription: false,
            planName: "Free",
          });
        }
      } catch (error) {
        console.error("Error checking subscription:", error);
        setSubscriptionData({
          hasSubscription: false,
          planName: "Free",
        });
      }
    };

    if (user._id || user.id) {
      checkSubscription();
    }
  }, [user._id, user.id]);

  return (
    <div className="min-h-screen bg-dashboard-bg flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 
        bg-card border-r border-dashboard-border 
        transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} 
        lg:translate-x-0 transition-transform duration-200 ease-in-out
        flex flex-col h-screen
      `}
      >
        {/* Header */}
        <div className="p-4 border-b border-dashboard-border">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold gradient-text">ChatAsBot CRM</h1>
            <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Navigation - Flex grow to take available space */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-2">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.id}
                  variant={currentView === item.id ? "default" : "ghost"}
                  className={`w-full justify-start ${
                    currentView === item.id ? "gradient-primary text-white" : "hover:bg-accent"
                  }`}
                  onClick={() => {
                    navigate(`/dashboard/${item.id === 'dashboard' ? '' : item.id}`);
                    setSidebarOpen(false);
                  }}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {item.label}
                </Button>
              );
            })}

            {/* Customers Collapsible Menu (Owner Only) */}
            {(!user?.role || user?.role === 'owner') && (
              <Collapsible open={customersOpen} onOpenChange={setCustomersOpen}>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-start hover:bg-accent"
                  >
                    <Users2 className="w-4 h-4 mr-2" />
                    Customers
                    <ChevronDown
                      className={`ml-auto h-4 w-4 transition-transform ${
                        customersOpen ? "rotate-180" : ""
                      }`}
                    />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 ml-6 mt-1">
                  <Button
                    variant={currentView === "create-customer" ? "default" : "ghost"}
                    className={`w-full justify-start text-sm ${
                      currentView === "create-customer"
                        ? "gradient-primary text-white"
                        : "hover:bg-accent"
                    }`}
                    onClick={() => {
                      navigate("/dashboard/create-customer");
                      setSidebarOpen(false);
                    }}
                  >
                    Add Customer
                  </Button>
                  <Button
                    variant={currentView === "customers-list" ? "default" : "ghost"}
                    className={`w-full justify-start text-sm ${
                      currentView === "customers-list"
                        ? "gradient-primary text-white"
                        : "hover:bg-accent"
                    }`}
                    onClick={() => {
                      navigate("/dashboard/customers-list");
                      setSidebarOpen(false);
                    }}
                  >
                    Customers List
                  </Button>
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Shopify Collapsible Menu */}
            <Collapsible open={shopifyOpen} onOpenChange={setShopifyOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-start hover:bg-accent"
                >
                  <Store className="w-4 h-4 mr-2" />
                  Shopify
                  <ChevronDown
                    className={`ml-auto h-4 w-4 transition-transform ${
                      shopifyOpen ? "rotate-180" : ""
                    }`}
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-1 ml-6 mt-1">
                <Button
                  variant={currentView === "shopify-integration" ? "default" : "ghost"}
                  className={`w-full justify-start text-sm ${
                    currentView === "shopify-integration"
                      ? "gradient-primary text-white"
                      : "hover:bg-accent"
                  }`}
                  onClick={() => {
                    navigate("/dashboard/shopify-integration");
                    setSidebarOpen(false);
                  }}
                >
                  Shopify Integration
                </Button>
                <Button
                  variant={currentView === "shopify-products" ? "default" : "ghost"}
                  className={`w-full justify-start text-sm ${
                    currentView === "shopify-products"
                      ? "gradient-primary text-white"
                      : "hover:bg-accent"
                  }`}
                  onClick={() => {
                    navigate("/dashboard/shopify-products");
                    setSidebarOpen(false);
                  }}
                >
                  Shopify Products
                </Button>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </nav>

        {/* User section - Simplified without subscription details */}
        <div className="p-4 border-t border-dashboard-border">
          <Card className="p-3">
            <div
              className="flex items-center space-x-3 mb-3 cursor-pointer hover:bg-accent/50 rounded-md p-1 -m-1"
              onClick={() => {
                navigate("/dashboard/settings");
                setSidebarOpen(false);
              }}
            >
              <Avatar className="w-8 h-8">
                <AvatarImage src={`https://avatar.vercel.sh/${user.email || "user"}.png`} />
                <AvatarFallback>{user.name?.charAt(0)?.toUpperCase() || "U"}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.name || "User"}</p>
                <Badge variant="outline" className="text-xs">
                  {subscriptionData.planName}
                </Badge>
              </div>
            </div>

            <Button variant="outline" size="sm" className="w-full" onClick={onLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </Card>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-0">
        {/* Mobile header with logout button */}
        <div className="lg:hidden bg-card border-b border-dashboard-border p-4 flex justify-between items-center">
          <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleChatHandover}
                title="Hand over active chat"
                className="relative"
              >
                <UserCog className="w-4 h-4" />
                {activeChat && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
                )}
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Desktop top bar with logout */}
        <div className="hidden lg:flex justify-end items-center gap-3 p-4 bg-card border-b border-dashboard-border">
          {isAdmin && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleChatHandover}
              title="Hand over active chat to admin"
              className="relative"
            >
              <UserCog className="w-4 h-4 mr-2" />
              Hand Over Chat
              {activeChat && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
              )}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Page content */}
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  );
};
