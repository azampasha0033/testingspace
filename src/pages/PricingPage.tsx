import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { usePlans } from '@/hooks/usePlans';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Loader2 } from 'lucide-react';
import { SharedHeader } from '@/components/SharedHeader';
import { SharedFooter } from '@/components/SharedFooter';

const PricingPage = () => {
  const navigate = useNavigate();
  const { plans, loading, error } = usePlans();

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price);
  };

  const handleSelectPlan = (planCode: string) => {
    const jwt = localStorage.getItem('jwt');
    if (jwt) {
      navigate('/checkout', { state: { planCode } });
    } else {
      navigate('/signup', { state: { planCode } });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>Pricing - ChatasBot WhatsApp Automation</title>
        <meta name="description" content="Choose the perfect WhatsApp automation plan for your business. Simple, transparent pricing with no hidden fees. Plans starting from affordable rates." />
        <meta name="keywords" content="WhatsApp automation pricing, WhatsApp Business pricing, chatbot pricing, messaging platform plans" />
        <link rel="canonical" href="https://chatasbot.com/pricing" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:title" content="Pricing - ChatasBot WhatsApp Automation" />
        <meta property="og:description" content="Choose the perfect WhatsApp automation plan for your business. Simple, transparent pricing with no hidden fees." />
        <meta property="og:url" content="https://chatasbot.com/pricing" />
        <meta property="og:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:title" content="Pricing - ChatasBot WhatsApp Automation" />
        <meta name="twitter:description" content="Choose the perfect WhatsApp automation plan for your business. Simple, transparent pricing with no hidden fees." />
        <meta name="twitter:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
      </Helmet>

      {/* Schema Markup for Pricing */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": "ChatasBot Pricing Plans",
          "description": "WhatsApp automation platform with various pricing plans for businesses of all sizes",
          "url": "https://chatasbot.com/pricing",
          "itemListElement": plans.map((plan, index) => ({
            "@type": "Offer",
            "name": plan.name,
            "price": plan.price,
            "priceCurrency": plan.currency || "PKR",
            "priceValidUntil": "2026-12-31",
            "availability": "https://schema.org/InStock",
            "url": "https://chatasbot.com/pricing",
            "description": index === 0 ? "Perfect for small businesses" : index === 1 ? "Best for growing businesses" : "For large organizations",
            "seller": {
              "@type": "Organization",
              "name": "ChatasBot",
              "logo": "https://chatasbot.com/assets/chatasbot-logo.png",
              "contactPoint": [
                {
                  "@type": "ContactPoint",
                  "telephone": "+44 7877 180793",
                  "contactType": "Customer Support",
                  "areaServed": "Worldwide",
                  "availableLanguage": ["English"]
                }
              ],
              "sameAs": [
                "https://www.facebook.com/ChatasBot",
                "https://www.linkedin.com/company/chatasbot",
                "https://www.instagram.com/chatasbot",
                "https://x.com/ChatasBot",
                "https://wa.me/447877180793"
              ]
            }
          }))
        })}
      </script>

      {/* Breadcrumb Schema */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://www.chatasbot.com/"
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": "Pricing",
              "item": "https://chatasbot.com/pricing"
            }
          ]
        })}
      </script>
      
      {/* Shared Header with Promo Banner */}
      <SharedHeader />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16">
        {/* Title Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose the perfect plan for your business. All plans include core features with no hidden fees.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-20">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        )}

        {/* Plans Grid */}
        {!loading && !error && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {plans.map((plan, index) => (
              <Card
                key={plan.code}
                className={`relative ${
                  index === 1 ? 'border-primary shadow-lg scale-105' : ''
                }`}
              >
                {index === 1 && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>
                    <div className="mt-4">
                      <span className="text-4xl font-bold text-foreground">
                        {formatPrice(plan.price, plan.currency)}
                      </span>
                      <span className="text-muted-foreground">
                        /{plan.months} {plan.months === 1 ? 'month' : 'months'}
                      </span>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                    {plan.messageLimit && (
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">
                          Up to {plan.messageLimit.toLocaleString()} messages
                        </span>
                      </li>
                    )}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    variant={index === 1 ? 'default' : 'outline'}
                    onClick={() => handleSelectPlan(plan.code)}
                  >
                    Get Started
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* FAQ Section */}
        <div className="mt-24 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Can I change plans later?</h3>
              <p className="text-muted-foreground">
                Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">What payment methods do you accept?</h3>
              <p className="text-muted-foreground">
                We accept all major credit cards, debit cards, and support various payment gateways for your convenience.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Is there a free trial?</h3>
              <p className="text-muted-foreground">
                Yes! Sign up to explore our platform with a trial period. No credit card required to start.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">What happens if I exceed my message limit?</h3>
              <p className="text-muted-foreground">
                You'll be notified when approaching your limit. You can upgrade your plan or purchase additional message credits as needed.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <SharedFooter />
    </div>
  );
};

export default PricingPage;
