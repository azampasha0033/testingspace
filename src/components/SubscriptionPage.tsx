import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Calendar, MessageSquare, CreditCard, Clock, AlertTriangle } from "lucide-react";
import { getClientIdByRole } from "@/utils/roleUtils";
import { API_CONFIG } from "@/config/api";

interface Subscription {
  id: string;
  status: string;
  startsAt: string;
  expiresAt: string;
  messagesUsed: number;
  remainingMessages: number;
  plan: {
    id: string;
    code: string;
    name: string;
    months: number;
    price: number;
    currency: string;
    features: string[];
    messageLimit: number;
  };
}

interface SubscriptionHistoryData {
  ok: boolean;
  clientId: string;
  subscriptions: Subscription[];
}

const getClientId = () => {
  const storedUser = localStorage.getItem("user");
  if (!storedUser) return null;
  try {
    const user = JSON.parse(storedUser);
    return user._id;
  } catch {
    return null;
  }
};

export const SubscriptionPage = () => {
  const navigate = useNavigate();
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionHistoryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubscriptionHistory = async () => {
      const clientId = getClientId();
      if (!clientId) return;

      try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/subscriptions/subscriptions-history/${clientId}`, {
          headers: {
            ...API_CONFIG.COMMON_HEADERS,
          },
        });
        const data = await response.json();
        if (data.ok) {
          setSubscriptionData(data);
        }
      } catch (error) {
        console.error("Error fetching subscription history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptionHistory();
  }, []);

  const getDaysLeft = (expiresAt: string) => {
    const expiryDate = new Date(expiresAt);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  const getUsagePercentage = (subscription: Subscription) => {
    const { messagesUsed, plan } = subscription;
    return (messagesUsed / plan.messageLimit) * 100;
  };

  const getStatusVariant = (status: string, expiresAt: string) => {
    if (status === "expired" || new Date(expiresAt) <= new Date()) return "destructive";
    if (status === "active") return "default";
    return "secondary";
  };

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <h1 className="text-3xl font-bold">Subscription</h1>
        <div className="text-center py-8">Loading subscription details...</div>
      </div>
    );
  }

  if (!subscriptionData || subscriptionData.subscriptions.length === 0) {
    return (
      <div className="space-y-6 p-6">
        <h1 className="text-3xl font-bold">Subscription</h1>
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <div>
                  <h3 className="font-semibold text-lg">No Active Subscription</h3>
                  <p className="text-sm text-muted-foreground">
                    Please reactivate your subscription or renew your subscription to access all features.
                  </p>
                </div>
              </div>
              <Button onClick={() => navigate("/reactivation")} className="gradient-primary">
                Reactivate Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Sort subscriptions: active first, then by start date (newest first)
  const sortedSubscriptions = [...subscriptionData.subscriptions].sort((a, b) => {
    if (a.status === "active" && b.status !== "active") return -1;
    if (a.status !== "active" && b.status === "active") return 1;
    return new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime();
  });

  const activeSubscription = sortedSubscriptions.find((sub) => sub.status === "active");

  return (
    <div className="space-y-6 p-6 bg-dashboard-bg min-h-screen">
      <div>
        <h1 className="text-3xl font-bold">Subscription History</h1>
        <p className="text-muted-foreground">View all your subscriptions and their details</p>
      </div>

      {/* Active Subscription Highlight */}
      {activeSubscription && (
        <Card className="border-primary bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              Active Subscription
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Plan</p>
              <p className="font-semibold text-lg">{activeSubscription.plan.name}</p>
              <p className="text-sm text-muted-foreground">
                {activeSubscription.plan.price} / {activeSubscription.plan.months} months
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Message Usage</p>
              <Progress value={getUsagePercentage(activeSubscription)} className="h-2 mb-1" />
              <p className="text-sm">
                {activeSubscription.messagesUsed.toLocaleString()} /{" "}
                {activeSubscription.plan.messageLimit.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Time Remaining</p>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <p className="font-semibold">{getDaysLeft(activeSubscription.expiresAt)} days</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Expires {new Date(activeSubscription.expiresAt).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subscription History List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">All Subscriptions ({sortedSubscriptions.length})</h2>
        <div className="grid gap-4">
          {sortedSubscriptions.map((subscription) => {
            const daysLeft = getDaysLeft(subscription.expiresAt);
            const usagePercentage = getUsagePercentage(subscription);
            const isExpired = new Date(subscription.expiresAt) <= new Date();

            return (
              <Card key={subscription.id} className={subscription.status === "active" ? "border-primary" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{subscription.plan.name}</CardTitle>
                    <Badge variant={getStatusVariant(subscription.status, subscription.expiresAt)}>
                      {isExpired ? "Expired" : subscription.status}
                    </Badge>
                  </div>
                  <CardDescription>
                    {new Date(subscription.startsAt).toLocaleDateString()} -{" "}
                    {new Date(subscription.expiresAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Message Usage */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Message Usage</p>
                      <Progress value={usagePercentage} className="h-2 mb-1" />
                      <p className="text-sm">
                        {subscription.messagesUsed.toLocaleString()} / {subscription.plan.messageLimit.toLocaleString()}
                      </p>
                    </div>

                    {/* Price */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Price</p>
                      <p className="font-semibold">{subscription.plan.price}</p>
                      <p className="text-xs text-muted-foreground">
                        {subscription.plan.months} month{subscription.plan.months > 1 ? "s" : ""}
                      </p>
                    </div>

                    {/* Status */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">{isExpired ? "Expired" : "Days Remaining"}</p>
                      {!isExpired && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <p className="font-semibold">{daysLeft} days</p>
                        </div>
                      )}
                      {isExpired && subscription.status !== "active" && (
                        <Button
                          size="sm"
                          onClick={() => navigate(`/reactivation?planCode=${subscription.plan.code}`)}
                          className="mt-1"
                        >
                          Reactivate
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Features */}
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground mb-2">Features:</p>
                    <div className="flex flex-wrap gap-1">
                      {subscription.plan.features.slice(0, 3).map((feature, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {feature.split(":")[0]}
                        </Badge>
                      ))}
                      {subscription.plan.features.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{subscription.plan.features.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
