import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { usePlans } from "@/hooks/usePlans";
import { SharedFooter } from "@/components/SharedFooter";
import { SharedHeader } from "@/components/SharedHeader";
import {
  MessageSquare,
  Users,
  Zap,
  BarChart,
  Send,
  FileText,
  Workflow,
  Tag,
  CheckCircle,
  Star,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Shield,
  Clock,
  Globe,
  QrCode,
  Smartphone,
} from "lucide-react";

interface LandingPageProps {
  onGetStarted?: () => void;
}

export const LandingPage = ({ onGetStarted }: LandingPageProps) => {
  const { plans, loading } = usePlans();
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    company: "",
    message: "",
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thank you for your message! We'll get back to you soon.");
    setContactForm({ name: "", email: "", company: "", message: "" });
  };

  const handleGetStarted = () => {
    window.location.href = "/login";
  };

  const features = [
    {
      icon: MessageSquare,
      title: "Auto Replies",
      description: "Chat bubbles responding automatically to customer inquiries 24/7 with smart responses.",
    },
    {
      icon: Workflow,
      title: "Flow Builder",
      description: "Drag-and-drop chat flow builder to create sophisticated automation without coding.",
    },
    {
      icon: Send,
      title: "Broadcast Messages",
      description: "Send bulk messages to thousands of contacts with personalization and scheduling.",
    },
    {
      icon: Clock,
      title: "Scheduled Messages",
      description: "Schedule messages to be sent at the perfect time for maximum engagement.",
    },
    {
      icon: Users,
      title: "Multi-Agent Dashboard",
      description: "Manage multiple agents and team members responding to customers in real-time.",
    },
    {
      icon: BarChart,
      title: "Reports & Analytics",
      description: "Track message delivery, read rates, and campaign performance with detailed insights.",
    },
  ];

  const useCases = [
    {
      icon: "🛍️",
      title: "E-commerce",
      description: "Send order confirmations & shipping updates",
    },
    {
      icon: "🏥",
      title: "Clinics & Salons",
      description: "Appointment reminders",
    },
    {
      icon: "🧾",
      title: "Service Providers",
      description: "Auto-reply to inquiries",
    },
    {
      icon: "🏫",
      title: "Schools & Courses",
      description: "Share results & schedules",
    },
    {
      icon: "🏢",
      title: "Agencies",
      description: "Run bulk campaigns for clients",
    },
  ];

  // Transform API plans data for display
  const transformedPlans = plans.map((plan, index) => ({
    name: plan.name,
    price: `${plan.price}`,
    period: `/${plan.months} month${plan.months > 1 ? "s" : ""}`,
    popular: index === 1, // Mark second plan as popular
    description:
      index === 0
        ? "Perfect for small businesses getting started"
        : index === 1
          ? "Best for growing businesses"
          : "For large organizations",
    features: plan.features,
    messageLimit: plan.messageLimit,
  }));

  // Fallback pricing if plans haven't loaded yet
  const fallbackPricing = [
    {
      name: "Starter",
      price: "$9",
      period: "/month",
      description: "Perfect for small businesses getting started",
      features: ["2,500 messages/month", "Basic templates", "Contact management", "Email support", "Basic analytics"],
    },
    {
      name: "Professional",
      price: "$17",
      period: "/month",
      popular: true,
      description: "Best for growing businesses",
      features: [
        "5,000 messages/month",
        "Advanced automation",
        "Priority support",
        "Advanced analytics",
        "Team collaboration",
        "API access",
        "Custom templates",
      ],
    },
    {
      name: "Enterprise",
      price: "$50",
      period: "/month",
      description: "For large organizations",
      features: [
        "Unlimited messages",
        "Custom integrations",
        "24/7 dedicated support",
        "Advanced analytics",
        "White-label option",
        "Custom workflows",
        "Multi-team management",
      ],
    },
  ];

  const pricing = loading || transformedPlans.length === 0 ? fallbackPricing : transformedPlans;

  const testimonials = [
    {
      name: "Maria Khan",
      company: "Marketing Manager @ BloomTech",
      text: "We started sending WhatsApp follow-ups instantly — no API, no approval delay!",
      rating: 5,
      avatar: "👩‍💼",
    },
    {
      name: "Hassan Raza",
      company: "E-commerce Seller",
      text: "Finally, an automation that uses my own WhatsApp number. It just works.",
      rating: 5,
      avatar: "👨‍💻",
    },
    {
      name: "Ayesha Malik",
      company: "Agency Owner",
      text: "My sales team automates hundreds of messages daily with no downtime.",
      rating: 5,
      avatar: "👩‍🦰",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Schema Markup */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "ChatasBot",
          "url": "https://chatasbot.com",
          "logo": "https://chatasbot.com/logo.png",
          "description": "Automate WhatsApp the Quick Way - No Meta API Needed! Connect your personal or business WhatsApp and manage chats, campaigns, and automation.",
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+44-7877-180793",
            "contactType": "Customer Support",
            "availableLanguage": ["English"]
          },
          "sameAs": [
            "https://chatasbot.com"
          ]
        })}
      </script>
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "ChatasBot",
          "url": "https://chatasbot.com",
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://chatasbot.com/search?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        })}
      </script>
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          "itemListElement": [
            {
              "@type": "SiteNavigationElement",
              "position": 1,
              "name": "Home",
              "description": "ChatasBot WhatsApp Automation Platform - No Meta API Needed",
              "url": "https://chatasbot.com/"
            },
            {
              "@type": "SiteNavigationElement",
              "position": 2,
              "name": "Pricing Plans",
              "description": "Choose the perfect plan for your business needs with flexible monthly or annual billing",
              "url": "https://chatasbot.com/pricing"
            },
            {
              "@type": "SiteNavigationElement",
              "position": 3,
              "name": "About Us",
              "description": "Learn about our mission to simplify WhatsApp automation for businesses worldwide",
              "url": "https://chatasbot.com/about"
            },
            {
              "@type": "SiteNavigationElement",
              "position": 4,
              "name": "Blog",
              "description": "Discover tips, tutorials, and insights on WhatsApp automation and business communication",
              "url": "https://chatasbot.com/blog"
            },
            {
              "@type": "SiteNavigationElement",
              "position": 5,
              "name": "FAQ",
              "description": "Find answers to commonly asked questions about WhatsApp automation",
              "url": "https://chatasbot.com/faq"
            },
            {
              "@type": "SiteNavigationElement",
              "position": 6,
              "name": "Contact",
              "description": "Get in touch with our team for support, partnerships, or inquiries",
              "url": "https://chatasbot.com/contact"
            },
            {
              "@type": "SiteNavigationElement",
              "position": 7,
              "name": "Login",
              "description": "Access your ChatasBot dashboard to manage campaigns and automation",
              "url": "https://chatasbot.com/login"
            }
          ]
        })}
      </script>
      
      {/* Shared Header with Logo */}
      <SharedHeader showPromoBanner={true} />

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#25D366]/5 via-white to-[#128C7E]/5" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#25D366]/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-[#128C7E]/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-left animate-fade-in">
              <div className="inline-flex items-center px-4 py-2 bg-[#25D366]/10 text-[#128C7E] rounded-full text-sm font-semibold mb-6 border border-[#25D366]/20">
                <Zap className="w-4 h-4 mr-2" />
                No Meta API. No Approvals. Just WhatsApp.
              </div>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight text-gray-900">
                Automate WhatsApp the{" "}
                <span className="bg-gradient-to-r from-[#25D366] to-[#128C7E] bg-clip-text text-transparent">
                  Quick Way
                </span>
              </h1>
              <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-[#128C7E]">
                No Meta API Needed!
              </h2>
              <p className="text-lg md:text-xl text-gray-600 mb-8 leading-relaxed">
                Connect your personal or business WhatsApp in seconds. Send messages, run campaigns, manage chats, and
                automate replies — all from your own number.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button
                  size="lg"
                  onClick={handleGetStarted}
                  className="bg-[#25D366] hover:bg-[#128C7E] text-white shadow-xl px-8 py-6 text-lg font-semibold transition-all hover:scale-105"
                >
                  <QrCode className="mr-3 w-5 h-5" />
                  Connect WhatsApp
                </Button>
              </div>
              <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-[#25D366]" />
                  No API keys required
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-[#25D366]" />
                  Setup in 30 seconds
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-[#25D366]" />
                  Free-form messages
                </div>
              </div>
            </div>
            <div className="relative animate-scale-in">
              <div className="relative bg-gradient-to-br from-[#25D366]/20 to-[#128C7E]/20 rounded-3xl p-8 backdrop-blur-sm border border-[#25D366]/30">
                <div className="bg-white rounded-2xl shadow-2xl p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-full flex items-center justify-center">
                      <QrCode className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-gray-900">Scan QR Code</p>
                      <p className="text-sm text-gray-600">Connect in seconds</p>
                    </div>
                  </div>
                  <div className="space-y-3 mb-4">
                    <div className="bg-[#25D366]/10 rounded-lg p-3 flex items-start animate-slide-up">
                      <CheckCircle className="w-5 h-5 text-[#25D366] mr-2 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700">✅ Order confirmed #1002</p>
                    </div>
                    <div className="bg-[#25D366]/10 rounded-lg p-3 flex items-start animate-slide-up" style={{ animationDelay: "0.1s" }}>
                      <CheckCircle className="w-5 h-5 text-[#25D366] mr-2 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700">🎉 Welcome to our store!</p>
                    </div>
                    <div className="bg-[#25D366]/10 rounded-lg p-3 flex items-start animate-slide-up" style={{ animationDelay: "0.2s" }}>
                      <CheckCircle className="w-5 h-5 text-[#25D366] mr-2 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700">📦 Your package is on the way</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <Smartphone className="w-8 h-8 text-[#25D366]" />
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-[#25D366] rounded-full animate-pulse" />
                      <div className="w-2 h-2 bg-[#25D366] rounded-full animate-pulse delay-150" />
                      <div className="w-2 h-2 bg-[#25D366] rounded-full animate-pulse delay-300" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              How Quick WhatsApp Automation Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Three simple steps to transform your WhatsApp into a powerful automation engine
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center shadow-xl border-2 border-[#25D366]/20 hover:shadow-2xl transition-all hover:scale-105 bg-gradient-to-br from-white to-[#25D366]/5">
              <CardContent className="pt-10 pb-8">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <QrCode className="w-10 h-10 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 bg-white border-4 border-[#25D366] rounded-full w-10 h-10 flex items-center justify-center font-bold text-[#128C7E]">
                    1
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900">Connect Your WhatsApp</h3>
                <p className="text-gray-600 leading-relaxed">
                  Scan a QR code (just like WhatsApp Web). Your phone stays connected while our platform handles the
                  automation.
                </p>
              </CardContent>
            </Card>
            <Card className="text-center shadow-xl border-2 border-[#25D366]/20 hover:shadow-2xl transition-all hover:scale-105 bg-gradient-to-br from-white to-[#25D366]/5">
              <CardContent className="pt-10 pb-8">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <Workflow className="w-10 h-10 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 bg-white border-4 border-[#25D366] rounded-full w-10 h-10 flex items-center justify-center font-bold text-[#128C7E]">
                    2
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900">Create Flows or Campaigns</h3>
                <p className="text-gray-600 leading-relaxed">
                  Add messages, triggers, and contacts directly. Build automation flows with our drag-and-drop builder.
                </p>
              </CardContent>
            </Card>
            <Card className="text-center shadow-xl border-2 border-[#25D366]/20 hover:shadow-2xl transition-all hover:scale-105 bg-gradient-to-br from-white to-[#25D366]/5">
              <CardContent className="pt-10 pb-8">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <Zap className="w-10 h-10 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 bg-white border-4 border-[#25D366] rounded-full w-10 h-10 flex items-center justify-center font-bold text-[#128C7E]">
                    3
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900">Sit Back & Watch Automation</h3>
                <p className="text-gray-600 leading-relaxed">
                  Your connected WhatsApp sends and receives automatically — no Meta approval needed. Track everything
                  in real-time.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-[#25D366]/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">Powerful Features Built-In</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to automate, manage, and scale your WhatsApp communication
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={index}
                  className="group hover:shadow-2xl transition-all duration-300 border-2 border-[#25D366]/20 shadow-lg hover:-translate-y-3 bg-white overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#25D366]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <CardHeader className="text-center pb-4 relative z-10">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-xl">
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-xl font-bold text-gray-900">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <p className="text-gray-600 leading-relaxed text-center">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Without Meta API Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">Why Go API-Free?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Skip the complexity, costs, and restrictions of Meta Business APIs
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 rounded-xl p-6">
                <h3 className="text-2xl font-bold mb-4 text-red-800 flex items-center">
                  <span className="text-3xl mr-3">❌</span> Meta Business API
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start text-red-700">
                    <span className="mr-2">•</span>
                    <span>Requires business verification & approval (can take weeks)</span>
                  </li>
                  <li className="flex items-start text-red-700">
                    <span className="mr-2">•</span>
                    <span>Limited by strict template message rules</span>
                  </li>
                  <li className="flex items-start text-red-700">
                    <span className="mr-2">•</span>
                    <span>Complex setup with technical barriers</span>
                  </li>
                  <li className="flex items-start text-red-700">
                    <span className="mr-2">•</span>
                    <span>Expensive per-message pricing model</span>
                  </li>
                  <li className="flex items-start text-red-700">
                    <span className="mr-2">•</span>
                    <span>Cannot use personal WhatsApp number</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-[#25D366]/10 to-[#128C7E]/10 border-2 border-[#25D366] rounded-xl p-6">
                <h3 className="text-2xl font-bold mb-4 text-[#128C7E] flex items-center">
                  <span className="text-3xl mr-3">✅</span> QuickWA (Our Platform)
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start text-[#128C7E]">
                    <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">No approval needed - connect instantly</span>
                  </li>
                  <li className="flex items-start text-[#128C7E]">
                    <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">Send free-form messages with no restrictions</span>
                  </li>
                  <li className="flex items-start text-[#128C7E]">
                    <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">Scan QR code and start in 30 seconds</span>
                  </li>
                  <li className="flex items-start text-[#128C7E]">
                    <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">One flat subscription - unlimited automation</span>
                  </li>
                  <li className="flex items-start text-[#128C7E]">
                    <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">Use your existing personal or business number</span>
                  </li>
                </ul>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">
                We connect directly with your existing WhatsApp using end-to-end encrypted sessions — fast, private, and
                flexible. No business verification, no template approvals, no limits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-[#25D366]/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">Perfect For Every Business</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how businesses like yours automate WhatsApp communication
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {useCases.map((useCase, index) => (
              <Card
                key={index}
                className="hover:shadow-xl transition-all duration-300 border-2 border-[#25D366]/20 hover:border-[#25D366] hover:-translate-y-2 bg-white"
              >
                <CardContent className="pt-8 text-center">
                  <div className="text-5xl mb-4">{useCase.icon}</div>
                  <h3 className="text-xl font-bold mb-3 text-gray-900">{useCase.title}</h3>
                  <p className="text-gray-600">{useCase.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">Powerful Dashboard, Simple Interface</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Manage everything from one intuitive dashboard
            </p>
          </div>

          <div className="relative">
  <div className="absolute inset-0 bg-gradient-to-br from-[#25D366]/20 to-[#128C7E]/20 rounded-3xl blur-3xl" />
  <Card className="relative overflow-hidden shadow-2xl border-2 border-[#25D366]/30">
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8">
      {/* Parent grid for side-by-side layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        {/* LEFT SIDE — Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="pt-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-[#25D366] rounded-lg flex items-center justify-center">
                  <QrCode className="w-6 h-6 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-white font-semibold">QR Scan</p>
                  <p className="text-white/60 text-sm">Connect device</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="pt-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-[#25D366] rounded-lg flex items-center justify-center">
                  <Workflow className="w-6 h-6 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-white font-semibold">Flow Builder</p>
                  <p className="text-white/60 text-sm">Create automation</p>
                </div>
              </div>
            </CardContent>
          </Card>


          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="pt-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-[#25D366] rounded-lg flex items-center justify-center">
                  <BarChart className="w-6 h-6 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-white font-semibold">Analytics</p>
                  <p className="text-white/60 text-sm">Track performance</p>
                </div>
              </div>
            </CardContent>
          </Card>


          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="pt-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-[#25D366] rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-white font-semibold">Agents</p>
                  <p className="text-white/60 text-sm">Chat Handling</p>
                </div>
              </div>
            </CardContent>
          </Card>


        </div>

        {/* RIGHT SIDE — Recent Messages */}
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Recent Messages</h3>
            <div className="flex items-center text-[#25D366]">
              <div className="w-2 h-2 bg-[#25D366] rounded-full mr-2 animate-pulse" />
              <span className="text-sm">Live</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="bg-[#25D366]/20 rounded-lg p-3 text-white text-sm flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-[#25D366]" />
              Message sent successfully ✅
            </div>
            <div className="bg-[#25D366]/20 rounded-lg p-3 text-white text-sm flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-[#25D366]" />
              Active Chats 100 📤
            </div>

              <div className="bg-[#25D366]/20 rounded-lg p-3 text-white text-sm flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-[#25D366]" />
              Campaign delivered to 1,234 contacts 📤
            </div>

          </div>
        </div>

      </div>
    </div>
  </Card>
</div>
</div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-[#25D366]/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Pay once, automate forever. No per-message fees or hidden costs.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricing.map((plan, index) => (
              <Card
                key={index}
                className={`relative flex flex-col h-full ${plan.popular ? "ring-4 ring-[#25D366] shadow-2xl scale-105 bg-gradient-to-br from-[#25D366]/5 to-white" : "shadow-lg bg-white"} border-2 border-[#25D366]/20`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white px-6 py-2 text-sm font-bold rounded-full shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardHeader className="text-center pb-8 pt-8">
                  <CardTitle className="text-2xl font-bold text-gray-900">{plan.name}</CardTitle>
                  <p className="text-gray-600 mt-2">{plan.description}</p>
                  <div className="text-5xl font-bold mt-6 mb-2">
                    {plan.price}
                    <span className="text-xl text-gray-500 font-normal">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 flex-1 flex flex-col">
                  <ul className="space-y-4 mb-8 flex-1">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-[#25D366] mr-3 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={handleGetStarted}
                    className={`w-full py-3 font-semibold ${plan.popular ? "bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#25D366] text-white shadow-lg" : "border-2 border-[#25D366] text-[#128C7E] hover:bg-[#25D366]/10"}`}
                    variant={plan.popular ? "default" : "outline"}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#E8F5E9] to-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 text-6xl">💬</div>
          <div className="absolute top-32 right-20 text-5xl">📱</div>
          <div className="absolute bottom-20 left-1/4 text-4xl">✨</div>
          <div className="absolute bottom-32 right-1/3 text-5xl">💬</div>
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              Trusted by Businesses Who Wanted Simplicity — Not Red Tape
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Entrepreneurs, agencies, and teams use ChatasBot to automate WhatsApp messaging in minutes — no Meta approval required.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="relative animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-2 p-6 border-t-4 border-[#25D366]">
                  <div className="flex items-start mb-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-full flex items-center justify-center text-2xl shadow-lg">
                      {testimonial.avatar}
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="flex mb-2">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="bg-[#25D366]/5 rounded-xl p-4 mb-4 relative">
                    <div className="absolute -left-2 top-4 w-0 h-0 border-t-8 border-t-transparent border-r-8 border-r-[#25D366]/5 border-b-8 border-b-transparent"></div>
                    <p className="text-gray-800 text-base leading-relaxed italic">
                      💬 "{testimonial.text}"
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-lg">{testimonial.name}</p>
                    <p className="text-[#128C7E] text-sm font-medium">{testimonial.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#25D366]/5 via-white to-[#128C7E]/5" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-32 h-32 bg-[#25D366] rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-[#128C7E] rounded-full blur-3xl animate-pulse delay-1000" />
        </div>
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Need Help or a Demo? Let's Chat on WhatsApp 💬
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We respond within minutes. No tickets, no delays — just a conversation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center mb-12">
            {/* Left side - Illustration placeholder */}
            <div className="hidden lg:flex justify-center items-center">
              <div className="relative">
                <div className="w-64 h-64 bg-gradient-to-br from-[#25D366]/20 to-[#128C7E]/20 rounded-3xl p-6 backdrop-blur-sm border-2 border-[#25D366]/30 shadow-2xl">
                  <div className="bg-white rounded-2xl shadow-xl p-4 h-full flex flex-col justify-center items-center">
                    <MessageSquare className="w-20 h-20 text-[#25D366] mb-4" />
                    <div className="space-y-2 w-full">
                      <div className="bg-[#25D366]/10 rounded-lg p-2 text-xs text-gray-700 animate-slide-up">
                        Hi 👋
                      </div>
                      <div className="bg-[#25D366]/10 rounded-lg p-2 text-xs text-gray-700 animate-slide-up" style={{ animationDelay: "0.2s" }}>
                        How can we help?
                      </div>
                      <div className="bg-[#25D366]/10 rounded-lg p-2 text-xs text-gray-700 animate-slide-up" style={{ animationDelay: "0.4s" }}>
                        Let's discuss automation! 🚀
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side - Contact options */}
            <div className="space-y-6">
              <Card className="border-2 border-[#25D366] shadow-2xl bg-gradient-to-br from-white to-[#25D366]/5 overflow-hidden">
                <CardContent className="p-8">
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Let's Talk About Your Automation Goals</h3>
                    <p className="text-gray-600">Choose your preferred way to connect</p>
                  </div>
                  
                  {/* Primary WhatsApp CTA */}
                  <a
                    href="https://api.whatsapp.com/send?phone=447877180793?text=Hi!%20I%20want%20to%20automate%20my%20WhatsApp."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mb-4"
                  >
                    <Button className="w-full py-6 text-lg bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#25D366] text-white shadow-xl transition-all hover:scale-105">
                      <MessageSquare className="mr-3 w-6 h-6" />
                      Chat with Support on WhatsApp<ArrowRight className="ml-3 w-5 h-5" />
                    </Button>
                  </a>

                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-white text-gray-500 font-medium">Or reach us via</span>
                    </div>
                  </div>

                  {/* Email option */}
                  <a
                    href="mailto:support@chatasbot.com"
                    className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group mb-3"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Mail className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4 flex-1">
                      <p className="font-semibold text-gray-900 group-hover:text-[#128C7E] transition-colors">
                        support@chatasbot.com
                      </p>
                      <p className="text-sm text-gray-600">Prefer email? We respond within 24 hours</p>
                    </div>
                  </a>

                  {/* Phone option */}
                  <a
                    href="tel:+447877180793"
                    className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Phone className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4 flex-1">
                      <p className="font-semibold text-gray-900 group-hover:text-[#128C7E] transition-colors">
                        +44 7877 180793
                      </p>
                      <p className="text-sm text-gray-600">Call us directly</p>
                    </div>
                  </a>

                  <div className="mt-6 p-4 bg-[#25D366]/5 rounded-xl border border-[#25D366]/20">
                    <div className="flex items-center text-sm text-gray-700">
                      <Clock className="w-5 h-5 text-[#25D366] mr-2 flex-shrink-0" />
                      <span className="font-medium">Available 9 AM – 9 PM PKT (Mon–Sat)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <SharedFooter />
    </div>
  );
};
