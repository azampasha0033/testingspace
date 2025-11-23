import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  Eye,
  Calendar,
  CreditCard,
  Clock,
  Package,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_CONFIG } from "@/config/api";

interface Plan {
  id: string;
  name: string;
  code: string;
  price: number;
  months: number;
  features: string[];
  messageLimit: number;
  currency: string;
}

interface Subscription {
  id: string;
  status: string;
  startsAt: string;
  startAt: string;
  expiresAt: string;
  endAt: string;
  messagesUsed: number;
  remainingMessages: number;
  plan: Plan;
  payment: {
    provider: string;
    txnId: string | null;
    verified: boolean;
    paidAt: string | null;
  };
  connectPayId?: string;
  click2PayLink?: string;
}

interface Customer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  phoneRaw: string;
  phoneE164: string;
  phoneVerified: boolean;
  role: string;
  clientId?: string;
  createdAt: string;
  activeSubscription?: Subscription;
  history?: Subscription[];
}

interface CustomersResponse {
  ok: boolean;
  customers: Customer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const CustomersListManager = () => {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [subscriptionHistory, setSubscriptionHistory] = useState<Subscription[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingModal, setLoadingModal] = useState(false);
  const limit = 50;

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const clientId = user._id || user.id;
  const apiKey = localStorage.getItem("apiKey");

  const fetchCustomers = async () => {
    if (!clientId || !apiKey) {
      toast({
        title: "Authentication Required",
        description: "Missing clientId or API key",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: limit.toString(),
        search: searchTerm,
        ...(verifiedFilter !== "all" && { verified: verifiedFilter }),
      });

      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/customers?${params}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
          clientId: clientId,
          apiKey: apiKey,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch customers");
      }

      const data: CustomersResponse = await response.json();

      if (data.ok) {
        setCustomers(data.customers);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch customers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [currentPage, verifiedFilter]);

  const handleSearch = () => {
    setCurrentPage(1);
    fetchCustomers();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatShortDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "default";
      case "expired":
        return "destructive";
      case "cancelled":
        return "secondary";
      default:
        return "outline";
    }
  };

  const fetchPlans = async () => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/plans`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.ok && data.plans) {
          setPlans(data.plans);
        }
      }
    } catch (error) {
      console.error("Error fetching plans:", error);
    }
  };

  const fetchSubscriptionDetails = async (targetClientId: string) => {
    if (!clientId || !apiKey) return;

    setLoadingModal(true);
    try {
      // Fetch subscription history (includes active subscription)
      const historyResponse = await fetch(
        `${API_CONFIG.BASE_URL}/subscriptions/subscriptions-history/${targetClientId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
            clientId: clientId,
            apiKey: apiKey,
          },
        },
      );

      if (historyResponse.ok) {
        const historyData = await historyResponse.json();
        const subs = historyData.subscriptions || [];
        setSubscriptionHistory(subs);
        
        // Update selected customer with active subscription
        const activeSub = subs.find((s: Subscription) => s.status === 'active');
        if (activeSub && selectedCustomer) {
          setSelectedCustomer({
            ...selectedCustomer,
            activeSubscription: activeSub
          });
        }
      }
    } catch (error) {
      console.error("Error fetching subscription details:", error);
      toast({
        title: "Error",
        description: "Failed to fetch subscription details",
        variant: "destructive",
      });
    } finally {
      setLoadingModal(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);


  const handleViewSubscription = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
    await fetchSubscriptionDetails(customer._id);
  };

  const handleAdminAction = async (action: string, customerId: string) => {
    if (!clientId || !apiKey) return;

    setActionLoading(true);
    try {
      let endpoint = "";
      let method = "POST";
      let body: any = { userId: customerId };

      switch (action) {
        case "activate":
          endpoint = `${API_CONFIG.BASE_URL}/subscribe/manual-activate`;
          break;
        case "cancel":
          endpoint = `${API_CONFIG.BASE_URL}/subscribe/cancel`;
          break;
        case "extend":
          endpoint = `${API_CONFIG.BASE_URL}/subscribe/extend`;
          break;
        case "regenerate":
          endpoint = `${API_CONFIG.BASE_URL}/subscribe/regenerate-paypro`;
          break;
        case "markPaid":
          endpoint = `${API_CONFIG.BASE_URL}/subscribe/paypro-update-payment-status`;
          break;
      }

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
          clientId: clientId,
          apiKey: apiKey,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${action} subscription`);
      }

      toast({
        title: "Success",
        description: `Subscription ${action} completed successfully`,
      });

      // Refresh customer data
      fetchCustomers();
      if (selectedCustomer) {
        const updatedCustomer = customers.find((c) => c._id === customerId);
        if (updatedCustomer) setSelectedCustomer(updatedCustomer);
      }
    } catch (error) {
      console.error(`Error ${action} subscription:`, error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : `Failed to ${action} subscription`,
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Customers List</CardTitle>
          <CardDescription>Manage and view all customers in the system</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={loading}>
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>

            <div className="flex gap-2">
              <Select value={verifiedFilter} onValueChange={setVerifiedFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by verification" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  <SelectItem value="true">Verified Only</SelectItem>
                  <SelectItem value="false">Unverified Only</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" onClick={() => fetchCustomers()} disabled={loading}>
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>

          {/* Results count */}
          <div className="text-sm text-muted-foreground">
            Showing {customers.length} of {total} customers
          </div>

          {/* Customers Table - Scrollable */}
          <div className="border rounded-lg overflow-x-auto">
            <Table className="min-w-[800px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Client ID</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Verified</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      Loading customers...
                    </TableCell>
                  </TableRow>
                ) : customers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No customers found
                    </TableCell>
                  </TableRow>
                ) : (
                  customers.map((customer) => (
                    <TableRow key={customer._id}>
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell>{customer.email}</TableCell>
                      <TableCell>{customer.phoneRaw}</TableCell>
                      <TableCell>
                        <span className="font-mono text-xs">{customer._id}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{customer.role}</Badge>
                      </TableCell>
                      <TableCell>
                        {customer.phoneVerified ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-500" />
                        )}
                      </TableCell>
                      <TableCell>
                        {customer.activeSubscription ? (
                          <Badge variant={getStatusBadgeVariant(customer.activeSubscription.status)}>
                            {customer.activeSubscription.status}
                          </Badge>
                        ) : (
                          <Badge variant="outline">No Plan</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleViewSubscription(customer)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1 || loading}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages || loading}
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subscription Details Modal - Responsive */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-4xl max-h-[90vh] flex flex-col overflow-hidden p-4 sm:p-6">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="text-lg sm:text-xl">Subscription Details</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">View and manage customer subscription</DialogDescription>
          </DialogHeader>

          {selectedCustomer && (
            <div className="space-y-4 sm:space-y-6 overflow-y-auto flex-1 pr-2">
              {loadingModal && (
                <div className="text-center py-4">
                  <RefreshCw className="w-4 h-4 sm:w-6 sm:h-6 animate-spin mx-auto mb-2" />
                  <p className="text-xs sm:text-sm text-muted-foreground">Loading subscription details...</p>
                </div>
              )}

              {/* Customer Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Customer Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Name</p>
                    <p className="font-medium text-sm sm:text-base break-words">{selectedCustomer.name}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Email</p>
                    <p className="font-medium text-sm sm:text-base break-all">{selectedCustomer.email}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium text-sm sm:text-base">{selectedCustomer.phoneRaw}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Role</p>
                    <Badge variant="outline" className="text-xs">
                      {selectedCustomer.role}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Active Subscription */}
              {selectedCustomer.activeSubscription ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Active Subscription</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Plan Name</p>
                        <p className="font-medium text-sm sm:text-base break-words">
                          {selectedCustomer.activeSubscription.plan?.name || "Unknown"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Plan Code</p>
                        <p className="font-medium font-mono text-xs sm:text-sm break-all">
                          {selectedCustomer.activeSubscription.plan?.code || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Price</p>
                        <p className="font-medium text-sm sm:text-base">
                          {selectedCustomer.activeSubscription.plan?.currency || "PKR"}{" "}
                          {selectedCustomer.activeSubscription.plan?.price || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Duration</p>
                        <p className="font-medium text-sm sm:text-base">
                          {selectedCustomer.activeSubscription.plan?.months}{" "}
                          {selectedCustomer.activeSubscription.plan?.months === 1 ? "Month" : "Months"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Message Limit</p>
                        <p className="font-medium text-sm sm:text-base">
                          {selectedCustomer.activeSubscription.plan?.messageLimit?.toLocaleString() || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Messages Used</p>
                        <p className="font-medium text-sm sm:text-base">
                          {selectedCustomer.activeSubscription.messagesUsed?.toLocaleString() || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Remaining Messages</p>
                        <p className="font-medium text-sm sm:text-base">
                          {selectedCustomer.activeSubscription.remainingMessages?.toLocaleString() || 0}
                        </p>
                      </div>
                      {selectedCustomer.activeSubscription.payment?.provider && (
                        <div>
                          <p className="text-xs sm:text-sm text-muted-foreground">Provider</p>
                          <Badge className="text-xs">{selectedCustomer.activeSubscription.payment.provider}</Badge>
                        </div>
                      )}
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Status</p>
                        <Badge
                          className="text-xs"
                          variant={getStatusBadgeVariant(selectedCustomer.activeSubscription.status)}
                        >
                          {selectedCustomer.activeSubscription.status}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Start Date</p>
                        <p className="font-medium text-sm sm:text-base">
                          {formatShortDate(selectedCustomer.activeSubscription.startsAt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Expiry Date</p>
                        <p className="font-medium text-sm sm:text-base">
                          {formatShortDate(selectedCustomer.activeSubscription.expiresAt)}
                        </p>
                      </div>
                      {selectedCustomer.activeSubscription.connectPayId && (
                        <div>
                          <p className="text-xs sm:text-sm text-muted-foreground">ConnectPay ID</p>
                          <p className="font-mono text-xs break-all">
                            {selectedCustomer.activeSubscription.connectPayId}
                          </p>
                        </div>
                      )}
                      {selectedCustomer.activeSubscription.payment?.txnId && (
                        <div>
                          <p className="text-xs sm:text-sm text-muted-foreground">Transaction ID</p>
                          <p className="font-mono text-xs break-all">
                            {selectedCustomer.activeSubscription.payment.txnId}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs sm:text-sm text-muted-foreground">Paid At</p>
                        <p className="font-medium text-sm sm:text-base">
                          {formatDate(selectedCustomer.activeSubscription.startAt)}
                        </p>
                      </div>
                      {selectedCustomer.activeSubscription.click2PayLink && (
                        <div className="col-span-1 sm:col-span-2 lg:col-span-3">
                          <p className="text-xs sm:text-sm text-muted-foreground">Payment Link</p>
                          <a
                            href={selectedCustomer.activeSubscription.click2PayLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline break-all"
                          >
                            {selectedCustomer.activeSubscription.click2PayLink}
                          </a>
                        </div>
                      )}
                    </div>

                    {selectedCustomer.activeSubscription.plan?.features &&
                      selectedCustomer.activeSubscription.plan.features.length > 0 && (
                        <div className="pt-3 sm:pt-4 border-t">
                          <p className="text-xs sm:text-sm font-medium mb-2 flex items-center gap-2">
                            <Package className="w-3 h-3 sm:w-4 sm:h-4" />
                            Plan Features
                          </p>
                          <ul className="space-y-1">
                            {selectedCustomer.activeSubscription.plan.features.map((feature, index) => (
                              <li
                                key={index}
                                className="text-xs sm:text-sm text-muted-foreground flex items-start gap-2"
                              >
                                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                <span className="break-words">{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">No active subscription</CardContent>
                </Card>
              )}

              {/* Admin Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Admin Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      className="text-xs"
                      onClick={() => handleAdminAction("activate", selectedCustomer._id)}
                      disabled={actionLoading}
                    >
                      <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">Activate Manually</span>
                      <span className="sm:hidden">Activate</span>
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="text-xs"
                      onClick={() => handleAdminAction("cancel", selectedCustomer._id)}
                      disabled={!selectedCustomer.activeSubscription || actionLoading}
                    >
                      <XCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">Cancel</span>
                      <span className="sm:hidden">Cancel</span>
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="text-xs"
                      onClick={() => handleAdminAction("extend", selectedCustomer._id)}
                      disabled={!selectedCustomer.activeSubscription || actionLoading}
                    >
                      <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">Extend</span>
                      <span className="sm:hidden">Extend</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => handleAdminAction("regenerate", selectedCustomer._id)}
                      disabled={!selectedCustomer.activeSubscription || actionLoading}
                    >
                      <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">Regenerate</span>
                      <span className="sm:hidden">Regen</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => handleAdminAction("markPaid", selectedCustomer._id)}
                      disabled={!selectedCustomer.activeSubscription || actionLoading}
                    >
                      <CreditCard className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">Mark as Paid</span>
                      <span className="sm:hidden">Paid</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Subscription History */}
              {subscriptionHistory.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Subscription History</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      All previous subscriptions for this customer
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-lg overflow-x-auto">
                      <Table className="min-w-[700px]">
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs whitespace-nowrap">Plan Name</TableHead>
                            <TableHead className="text-xs whitespace-nowrap">Plan Code</TableHead>
                            <TableHead className="text-xs whitespace-nowrap">Price</TableHead>
                            <TableHead className="text-xs whitespace-nowrap">Start Date</TableHead>
                            <TableHead className="text-xs whitespace-nowrap">End Date</TableHead>
                            <TableHead className="text-xs whitespace-nowrap">Status</TableHead>
                            <TableHead className="text-xs whitespace-nowrap">Provider</TableHead>
                            <TableHead className="text-xs whitespace-nowrap">Paid At</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {subscriptionHistory.map((sub) => (
                            <TableRow key={sub.id}>
                              <TableCell className="font-medium text-xs sm:text-sm whitespace-nowrap">
                                {sub.plan?.name || "Unknown"}
                              </TableCell>
                              <TableCell className="font-mono text-xs whitespace-nowrap">
                                {sub.plan?.code || "N/A"}
                              </TableCell>
                              <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                                {sub.plan?.currency || "PKR"} {sub.plan?.price || "N/A"}
                              </TableCell>
                              <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                                {formatShortDate(sub.startsAt)}
                              </TableCell>
                              <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                                {formatShortDate(sub.expiresAt)}
                              </TableCell>
                              <TableCell className="whitespace-nowrap">
                                <Badge className="text-xs" variant={getStatusBadgeVariant(sub.status)}>
                                  {sub.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="whitespace-nowrap">
                                <Badge className="text-xs" variant="outline">
                                  {sub.payment?.provider || "N/A"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                                {sub.startAt ? formatDate(sub.startAt) : "-"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
