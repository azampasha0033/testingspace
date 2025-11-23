import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/services/authService";
import { API_CONFIG } from "@/config/api";
import { usePlans } from "@/hooks/usePlans";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Loader2, CheckCircle2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = "create" | "verify" | "activate";

export const AdminCustomerCreation = () => {
  const { toast } = useToast();
  const { plans, loading: plansLoading } = usePlans();

  const [step, setStep] = useState<Step>("create");
  const [isLoading, setIsLoading] = useState(false);

  // Step 1: Customer creation
  const [customerData, setCustomerData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    clientId: "",
  });

  // Step 2: OTP verification
  const [otpCode, setOtpCode] = useState("");
  const [userId, setUserId] = useState("");
  const [token, setToken] = useState("");

  // Step 3: Subscription activation
  const [subscriptionData, setSubscriptionData] = useState({
    planCode: "",
    startDate: new Date(),
    endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
    overridePrice: 0,
  });

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerData.name || !customerData.email || !customerData.password || !customerData.phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.signup({
        ...customerData,
        clientId: customerData.clientId || undefined,
      });

      if (response.status === 201 || response.status === 200) {
        toast({
          title: "OTP Sent",
          description: `OTP has been sent to ${customerData.phone}. Please enter the code to verify.`,
        });
        setStep("verify");
      } else {
        throw new Error(response.data.error || "Failed to create customer");
      }
    } catch (error) {
      console.error("Error creating customer:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create customer",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otpCode || otpCode.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter a valid 6-digit OTP code",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.verifyPhone(customerData.phone, otpCode);

      if (response.status === 200 && response.data.ok) {
        setUserId(response.data.user?._id || response.data.user?.id);
        setToken(response.data.token);

        toast({
          title: "Phone Verified",
          description: "Customer account has been verified. Now select a plan to activate.",
        });
        setStep("activate");
      } else {
        throw new Error(response.data.error || "Failed to verify OTP");
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      toast({
        title: "Verification Failed",
        description: error instanceof Error ? error.message : "Failed to verify OTP",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!subscriptionData.planCode) {
      toast({
        title: "Select a Plan",
        description: "Please select a subscription plan",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const finalClientId = customerData.clientId || userId;

      // Format dates to ISO string for API
      const subscribePayload = {
        userId,
        clientId: finalClientId,
        status: "active",
        planCode: subscriptionData.planCode,
        startAt: subscriptionData.startDate.toISOString(),
        endAt: subscriptionData.endDate.toISOString(),
        overridePrice: subscriptionData.overridePrice,
      };

      // Call 1: Activate subscription
      const subscribeResponse = await fetch(`${API_CONFIG.BASE_URL}/api/subscribe/manual-activate`, {
        method: "POST",
        headers: API_CONFIG.COMMON_HEADERS,
        body: JSON.stringify(subscribePayload),
      });

      const subscribeData = await subscribeResponse.json();

      if (!subscribeResponse.ok || (!subscribeData.ok && !subscribeData.success)) {
        throw new Error(subscribeData.error || subscribeData.message || "Failed to activate subscription");
      }

      // Call 2: Register client
      const registerPayload = {
        clientId: finalClientId,
        name: customerData.name,
        plan: subscriptionData.planCode,
        siteUrl: "", // Can be added to form if needed
        user_id: userId,
        expiresAt: subscriptionData.endDate.toISOString(),
      };

      const registerResponse = await fetch(`${API_CONFIG.BASE_URL}/register-client`, {
        method: "POST",
        headers: API_CONFIG.COMMON_HEADERS,
        body: JSON.stringify(registerPayload),
      });

      const registerData = await registerResponse.json();

      if (!registerResponse.ok || !registerData.success) {
        throw new Error(registerData.error || "Failed to register client");
      }

      // Both calls succeeded
      toast({
        title: "Subscription Activated",
        description: `Customer has been successfully activated with ${subscriptionData.planCode} plan!`,
      });

      // Reset form
      setStep("create");
      setCustomerData({ name: "", email: "", password: "", phone: "", clientId: "" });
      setOtpCode("");
      setUserId("");
      setToken("");
      setSubscriptionData({
        planCode: "",
        startDate: new Date(),
        endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        overridePrice: 0,
      });
    } catch (error) {
      console.error("Error activating subscription:", error);
      toast({
        title: "Activation Failed",
        description: error instanceof Error ? error.message : "Failed to activate subscription",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setIsLoading(true);
    try {
      const response = await authService.resendOTP(customerData.phone);

      if (response.status === 200) {
        toast({
          title: "OTP Resent",
          description: "A new OTP has been sent to the customer's phone",
        });
      } else {
        throw new Error(response.data.error || "Failed to resend OTP");
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to resend OTP",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold gradient-text">Create Customer Account</h1>
        <p className="text-muted-foreground mt-2">Create and activate customer accounts with OTP verification</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4 mb-8">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center",
              step === "create"
                ? "bg-primary text-primary-foreground"
                : step === "verify" || step === "activate"
                  ? "bg-green-500 text-white"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {step === "verify" || step === "activate" ? <CheckCircle2 className="w-5 h-5" /> : "1"}
          </div>
          <span className={cn("font-medium", step === "create" ? "text-foreground" : "text-muted-foreground")}>
            Create
          </span>
        </div>

        <div className="w-12 h-0.5 bg-border" />

        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center",
              step === "verify"
                ? "bg-primary text-primary-foreground"
                : step === "activate"
                  ? "bg-green-500 text-white"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {step === "activate" ? <CheckCircle2 className="w-5 h-5" /> : "2"}
          </div>
          <span className={cn("font-medium", step === "verify" ? "text-foreground" : "text-muted-foreground")}>
            Verify OTP
          </span>
        </div>

        <div className="w-12 h-0.5 bg-border" />

        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center",
              step === "activate" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
            )}
          >
            3
          </div>
          <span className={cn("font-medium", step === "activate" ? "text-foreground" : "text-muted-foreground")}>
            Activate Plan
          </span>
        </div>
      </div>

      {/* Step 1: Create Customer */}
      {step === "create" && (
        <Card>
          <CardHeader>
            <CardTitle>Customer Information</CardTitle>
            <CardDescription>Enter customer details to create their account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateCustomer} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={customerData.name}
                    onChange={(e) => setCustomerData({ ...customerData, name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerData.email}
                    onChange={(e) => setCustomerData({ ...customerData, email: e.target.value })}
                    placeholder="john@example.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={customerData.phone}
                    onChange={(e) => setCustomerData({ ...customerData, phone: e.target.value })}
                    placeholder="03001234567"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={customerData.password}
                    onChange={(e) => setCustomerData({ ...customerData, password: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="clientId">Client ID (Optional)</Label>
                  <Input
                    id="clientId"
                    value={customerData.clientId}
                    onChange={(e) => setCustomerData({ ...customerData, clientId: e.target.value })}
                    placeholder="Leave empty for auto-generation"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Account & Send OTP"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Verify OTP */}
      {step === "verify" && (
        <Card>
          <CardHeader>
            <CardTitle>Verify Phone Number</CardTitle>
            <CardDescription>OTP has been sent to {customerData.phone}. Enter the 6-digit code.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">OTP Code *</Label>
                <Input
                  id="otp"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="text-center text-2xl tracking-widest"
                  required
                />
              </div>

              <div className="flex gap-3">
                <Button type="submit" className="flex-1" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify OTP"
                  )}
                </Button>

                <Button type="button" variant="outline" onClick={handleResendOTP} disabled={isLoading}>
                  Resend OTP
                </Button>
              </div>

              <Button type="button" variant="ghost" className="w-full" onClick={() => setStep("create")}>
                Back to Customer Info
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Activate Subscription */}
      {step === "activate" && (
        <Card>
          <CardHeader>
            <CardTitle>Activate Subscription</CardTitle>
            <CardDescription>Select a plan and dates to activate the customer's subscription</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleActivateSubscription} className="space-y-6">
              {/* Plan Selection Cards */}
              <div className="space-y-3">
                <Label>Select Plan *</Label>
                {plansLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : plans.length === 0 ? (
                  <Card className="p-6 text-center">
                    <p className="text-muted-foreground">No plans available</p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {plans.map((plan) => (
                      <Card
                        key={plan.code}
                        className={cn(
                          "cursor-pointer transition-all hover:shadow-md",
                          subscriptionData.planCode === plan.code
                            ? "border-primary bg-primary/5 shadow-md"
                            : "hover:border-primary/50",
                        )}
                        onClick={() => setSubscriptionData({ ...subscriptionData, planCode: plan.code })}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-lg">{plan.name}</CardTitle>
                            {subscriptionData.planCode === plan.code && (
                              <div className="rounded-full bg-primary p-1">
                                <Check className="h-3 w-3 text-primary-foreground" />
                              </div>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-2xl font-bold">
                            {plan.currency} {plan.price}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Duration: {plan.months} {plan.months === 1 ? "month" : "months"}
                          </p>
                          {plan.messageLimit && (
                            <p className="text-sm text-muted-foreground">Messages: {plan.messageLimit}</p>
                          )}
                          {plan.features && plan.features.length > 0 && (
                            <ul className="text-xs text-muted-foreground space-y-1 mt-2">
                              {plan.features.slice(0, 3).map((feature, idx) => (
                                <li key={idx} className="flex items-start gap-1">
                                  <span className="text-primary mt-0.5">•</span>
                                  <span>{feature}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Date Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date (startAt)</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {format(subscriptionData.startDate, "PPP")}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={subscriptionData.startDate}
                        onSelect={(date) => date && setSubscriptionData({ ...subscriptionData, startDate: date })}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>End Date (endAt)</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {format(subscriptionData.endDate, "PPP")}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={subscriptionData.endDate}
                        onSelect={(date) => date && setSubscriptionData({ ...subscriptionData, endDate: date })}
                        disabled={(date) => date < subscriptionData.startDate}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Override Price */}
              <div className="space-y-2">
                <Label htmlFor="price">Override Price (0 for free activation)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={subscriptionData.overridePrice}
                  onChange={(e) =>
                    setSubscriptionData({ ...subscriptionData, overridePrice: parseFloat(e.target.value) || 0 })
                  }
                  placeholder="0"
                />
                <p className="text-xs text-muted-foreground">Set to 0 to activate subscription without payment</p>
              </div>

              {/* Customer Summary */}
              <Card className="bg-muted/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Customer Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Name:</span>
                    <span className="font-medium">{customerData.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Email:</span>
                    <span className="font-medium">{customerData.email}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Phone:</span>
                    <span className="font-medium">{customerData.phone}</span>
                  </div>
                  {subscriptionData.planCode && (
                    <div className="flex justify-between text-sm pt-2 border-t">
                      <span className="text-muted-foreground">Plan:</span>
                      <span className="font-medium">{subscriptionData.planCode}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button type="submit" className="w-full" disabled={isLoading || !subscriptionData.planCode}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Activating Subscription...
                    </>
                  ) : (
                    "Activate Subscription (Manual)"
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setStep("verify")}
                  disabled={isLoading}
                >
                  Back to OTP Verification
                </Button>
              </div>

              {/* API Info */}
              <div className="bg-muted/30 p-3 rounded-md space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground">
                    <strong>API Endpoints:</strong>
                  </p>
                  <p className="text-xs text-muted-foreground">1. POST /api/subscribe/manual-activate</p>
                  <p className="text-xs text-muted-foreground">2. POST /register-client</p>
                </div>
                <p className="text-xs text-muted-foreground">Both endpoints must succeed for complete activation.</p>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
