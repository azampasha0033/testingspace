import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Check, Loader2, Tag } from 'lucide-react';
import { billingService } from '@/services/billingService';
import { subscriptionService } from '@/services/subscriptionService';
import { toast } from '@/hooks/use-toast';
import { API_CONFIG } from '@/config/api';

interface Plan {
  name: string;
  code: string;
  price: number;
  months: number;
  features: string[];
  messageLimit?: number;
  currency: string;
}

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Promo code states
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoValidating, setPromoValidating] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [discountedTotal, setDiscountedTotal] = useState(0);

  // Parse planCode - payment gateway may use ? instead of & causing malformed URL
  const rawPlanCode = searchParams.get('planCode');
  const planCode = rawPlanCode ? rawPlanCode.split('?')[0] : null;
  const clientId = localStorage.getItem('user_id') || 'default';
  const userName = localStorage.getItem('user_name') || 'User';
  
  // If planCode contains additional params due to malformed URL, parse them manually
  const urlParams = new URLSearchParams(window.location.search.replace(/\?/g, '&').substring(1));

  useEffect(() => {
    if (!planCode) {
      navigate('/plans');
      return;
    }
    loadPlanDetails();
  }, [planCode, navigate]);

  useEffect(() => {
    // Check URL params for payment status - use urlParams to handle malformed URLs
    const status = urlParams.get('status');
    const ordId = urlParams.get('ordId');
    const msg = urlParams.get('msg');

    console.log('Checking payment status:', { status, ordId, msg, fullUrl: window.location.href });

    if (status === 'Success' && ordId) {
      console.log('Payment success detected, updating status...');
      
      updatePayProManualStatus(ordId);
    } else if (status && status !== 'Success') {
      console.log('Payment failed:', { status, ordId, msg });
      setError('Payment failed. Please try again.');
      toast({
        title: "Payment Failed",
        description: msg || "Your payment could not be processed. Please try again.",
        variant: "destructive"
      });
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [searchParams]);

  const updatePayProManualStatus = async (ordId: string) => {
    try {
      console.log('Updating PayPro manual status for ordId:', ordId);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/paypro-update-manual-status?csvinvoiceids=${ordId}`, {
        method: 'GET',
        headers: {
          ...API_CONFIG.COMMON_HEADERS,
        }
      });

      const data = await response.json();
      console.log('PayPro manual status update response:', data);
      
      if (response.ok && data.ok && data.subscriptionId) {
        console.log('Payment confirmed! Subscription updated:', data.subscriptionId);
        
        // Stop polling if active
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }
        
        // Fetch and store API key
        const userId = localStorage.getItem('user_id');
        if (userId) {
          try {
            const apiKeyResponse = await fetch(`${API_CONFIG.BASE_URL}/get-api-key/${userId}`, {
              method: 'GET',
              headers: {
                ...API_CONFIG.COMMON_HEADERS,
              }
            });
            const apiKeyData = await apiKeyResponse.json();
            if (apiKeyData.ok && apiKeyData.apiKey) {
              localStorage.setItem('apiKey', apiKeyData.apiKey);
              console.log('API key fetched and stored');
            }
          } catch (apiError) {
            console.error('Error fetching API key:', apiError);
          }
        }
        
        toast({
          title: "Payment successful!",
          description: "Your subscription is now active.",
        });
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
        
        return true;
      } else {
        console.error('Failed to update PayPro manual status:', data);
        return false;
      }
    } catch (error) {
      console.error('Error updating PayPro manual status:', error);
      return false;
    }
  };

  const startPollingSubscriptionStatus = () => {
    let attempts = 0;
    const maxAttempts = 9; // 1.5 minutes with 10 second intervals
    
    const checkStatus = async () => {
      attempts++;
      console.log(`Checking subscription status - attempt ${attempts}/${maxAttempts}`);
      
      try {
        const result = await subscriptionService.checkSubscription(clientId);
        console.log('Subscription status result:', result);
        
        if (result.ok && result.subscribed) {
          console.log('Subscription is now active!');
          
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
          }
          
          toast({
            title: "Payment successful!",
            description: "Your subscription is now active.",
          });
          
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
          
          return;
        }
        
        if (attempts >= maxAttempts) {
          console.log('Max polling attempts reached');
          setError('Payment verification timeout. Please check your subscription status.');
          
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
          }
        }
      } catch (error) {
        console.error('Error checking subscription status:', error);
        if (attempts >= maxAttempts) {
          setError('Failed to verify payment status. Please check your subscription.');
          
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
          }
        }
      }
    };
    
    // Start immediate check, then every 10 seconds
    checkStatus();
    pollingIntervalRef.current = setInterval(checkStatus, 10000);
  };

  const loadPlanDetails = async () => {
    try {
      const response = await billingService.listPlans();
      
      if (response.status === 200 && response.data.ok) {
        const plans = response.data.plans || [];
        const plan = plans.find((p: any) => p.code === planCode);
        
        if (plan) {
          setSelectedPlan({
            name: plan.name,
            code: plan.code,
            price: plan.price,
            months: plan.months,
            features: plan.features || [],
            messageLimit: plan.messageLimit,
            currency: plan.currency
          });
          setDiscountedTotal(plan.price);
        } else {
          setError('Plan not found');
        }
      } else {
        setError('Failed to load plan details');
      }
    } catch (error) {
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim() || !selectedPlan) return;
    
    setPromoValidating(true);
    try {
      const response = await billingService.validatePromoCode(
        promoCode.trim(),
        selectedPlan.price,
        clientId
      );
      
      if (response.status === 200 && response.data.success) {
        const { discount: discountAmount, newTotal } = response.data.data;
        
        setDiscount(discountAmount);
        setDiscountedTotal(newTotal);
        setPromoApplied(true);
        
        toast({
          title: "Promo code applied!",
          description: response.data.message || `You saved ${formatPrice(discountAmount, selectedPlan.currency)}`,
        });
      } else {
        toast({
          title: "Invalid promo code",
          description: response.data.message || "This promo code is not valid or has expired.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to validate promo code. Please try again.",
        variant: "destructive"
      });
    } finally {
      setPromoValidating(false);
    }
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setPromoApplied(false);
    setDiscount(0);
    setDiscountedTotal(selectedPlan?.price || 0);
  };


  const handleConfirmSubscription = async () => {
    if (!selectedPlan) return;
    
    setProcessing(true);
    setError('');
    
    try {
      const response = await billingService.subscribe(
        clientId,
        selectedPlan.code,
        'paypro',
        false,
        promoApplied ? discountedTotal : undefined
      );
      
      console.log('API Response:', response);
      console.log('Response data:', response.data);
      console.log('Click2PayUrl:', response.data.Click2PayUrl);
      
      if (response.status === 200 && response.data.ok) {
        // Check if we have a Click2PayUrl for payment redirect
        if (response.data.Click2PayUrl) {
          console.log('Original payment URL:', response.data.Click2PayUrl);
          
          // Add callback_url parameter with current page URL
          const currentUrl = window.location.href;
          const separator = response.data.Click2PayUrl.includes('?') ? '&' : '?';
          const paymentUrlWithCallback = `${response.data.Click2PayUrl}${separator}callback_url=${encodeURIComponent(currentUrl)}`;
          
          console.log('Payment URL with callback:', paymentUrlWithCallback);
          console.log('Subscription ID:', response.data.subscriptionId);
          
          // Store subscription info for later use
          if (response.data.subscriptionId) {
            localStorage.setItem('pending_subscription_id', response.data.subscriptionId);
          }
          
          // Redirect to payment URL in same tab
          window.location.href = paymentUrlWithCallback;
          
          return;
        }
        
        // If no Click2PayUrl, show error - payment URL should always be returned for paypro
        console.error('No Click2PayUrl in response. Response:', response.data);
        setError('Payment URL not generated. Please contact support or try again.');
        toast({
          title: "Payment Error",
          description: "Unable to generate payment link. Please try again or contact support.",
          variant: "destructive"
        });
      } else {
        setError(response.data.error || 'Failed to process subscription');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      setError('Network error occurred');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex justify-center items-center min-h-screen">
            <Card className="w-full max-w-md">
              <CardContent className="p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p>Loading plan details...</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex justify-center items-center min-h-screen">
            <Card className="w-full max-w-md">
              <CardContent className="p-8 text-center">
                <p className="text-destructive mb-4">{error}</p>
                <Button onClick={() => navigate('/plans')} variant="outline">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Plans
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!selectedPlan) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex justify-center items-center min-h-screen">
            <Card className="w-full max-w-md">
              <CardContent className="p-8 text-center">
                <p className="mb-4">Plan not found</p>
                <Button onClick={() => navigate('/plans')} variant="outline">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Plans
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const formatPrice = (price: number, currency: string = selectedPlan?.currency || 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const monthlyPrice = selectedPlan.months > 1 ? 
    selectedPlan.price / selectedPlan.months : 
    selectedPlan.price;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-8">
          <Button 
            onClick={() => navigate('/plans')} 
            variant="outline" 
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Plans
          </Button>
          
          <h1 className="text-3xl font-bold">Checkout</h1>
          <p className="text-muted-foreground">Complete your subscription purchase</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Plan Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Plan Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-xl font-bold">{selectedPlan.name}</h3>
                <p className="text-muted-foreground">
                  {selectedPlan.months} month{selectedPlan.months > 1 ? 's' : ''} subscription
                </p>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>Plan Price</span>
                  <span className="font-semibold">{formatPrice(selectedPlan.price)}</span>
                </div>
                {selectedPlan.months > 1 && (
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <span>Per month</span>
                    <span>{formatPrice(monthlyPrice)}</span>
                  </div>
                )}
                {selectedPlan.messageLimit && (
                  <div className="flex justify-between items-center text-sm">
                    <span>Message Limit</span>
                    <span>{selectedPlan.messageLimit.toLocaleString()}/month</span>
                  </div>
                )}
              </div>
              
              <Separator />
              
              {/* Promo Code Section */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Promo Code</label>
                {!promoApplied ? (
                  <div className="flex gap-2">
                    <Input
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="Enter promo code"
                      disabled={promoValidating}
                    />
                    <Button 
                      onClick={handleApplyPromo}
                      disabled={!promoCode.trim() || promoValidating}
                      variant="outline"
                      size="sm"
                    >
                      {promoValidating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Tag className="h-4 w-4 mr-1" />
                          Apply
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-600">{promoCode}</span>
                    </div>
                    <Button 
                      onClick={handleRemovePromo}
                      variant="ghost"
                      size="sm"
                      className="h-auto p-1 text-xs"
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
              
              {promoApplied && discount > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span>Subtotal</span>
                      <span>{formatPrice(selectedPlan.price)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  </div>
                </>
              )}
              
              <Separator />
              
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total</span>
                <span>{formatPrice(promoApplied ? discountedTotal : selectedPlan.price)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle>What's Included</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {selectedPlan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Confirm Button */}
        <Card className="mt-8">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                By confirming this purchase, you agree to our terms of service.
                Your subscription will be activated immediately.
              </p>
              
              {error && (
                <p className="text-destructive text-sm">{error}</p>
              )}
              
              <Button 
                onClick={handleConfirmSubscription}
                className="w-full md:w-auto px-8 py-3 text-lg"
                disabled={processing}
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Pay Now'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;