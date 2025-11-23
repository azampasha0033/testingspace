import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import { SharedHeader } from '@/components/SharedHeader';
import { SharedFooter } from '@/components/SharedFooter';

const ContactPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim() || formData.name.length > 100) {
      toast({
        title: 'Invalid Name',
        description: 'Name is required and must be less than 100 characters.',
        variant: 'destructive',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email) || formData.email.length > 255) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address (max 255 characters).',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.message.trim() || formData.message.length > 2000) {
      toast({
        title: 'Invalid Message',
        description: 'Message is required and must be less than 2000 characters.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      toast({
        title: 'Message Sent!',
        description: 'Thank you for contacting us. We\'ll get back to you within 24 hours.',
      });
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
      setLoading(false);
    }, 1000);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>Contact Us - ChatasBot WhatsApp Automation</title>
        <meta name="description" content="Get in touch with ChatasBot support team. We're here to help with any questions about WhatsApp automation, pricing, or technical support." />
        <meta name="keywords" content="contact ChatasBot, WhatsApp automation support, customer service, technical support" />
        <link rel="canonical" href="https://chatasbot.com/contact" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:title" content="Contact Us - ChatasBot WhatsApp Automation" />
        <meta property="og:description" content="Get in touch with ChatasBot support team. We're here to help with any questions about WhatsApp automation." />
        <meta property="og:url" content="https://chatasbot.com/contact" />
        <meta property="og:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:title" content="Contact Us - ChatasBot" />
        <meta name="twitter:description" content="Get in touch with ChatasBot support team. We're here to help with any questions about WhatsApp automation." />
        <meta name="twitter:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
      </Helmet>

      {/* Schema Markup for Contact Page */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ContactPage",
          "name": "Contact ChatasBot",
          "description": "Get in touch with ChatasBot support team",
          "mainEntity": {
            "@type": "Organization",
            "name": "ChatasBot",
            "url": "https://chatasbot.com",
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
              "name": "Contact",
              "item": "https://chatasbot.com/contact"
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Get In Touch</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Contact Info Cards */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Mail className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Email Us</CardTitle>
                <CardDescription>
                  Send us an email anytime and we'll get back to you within 24 hours.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <a
                  href="mailto:support@chatasbot.com"
                  className="text-primary hover:underline"
                >
                  support@chatasbot.com
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Phone className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Call Us</CardTitle>
                <CardDescription>
                  Available Monday to Friday from 9am to 6pm EST.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <a
                  href="tel:+447877180793"
                  className="text-primary hover:underline"
                >
                  +44 7877 180793
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <MapPin className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Visit Us</CardTitle>
                <CardDescription>
                  Come visit our office for a coffee and chat.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <address className="not-italic text-sm">
                  ChatasBot HQ
                  <br />
                  London, United Kingdom
                  <br />
                  <br />
                  WhatsApp: +44 7877 180793
                </address>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Send us a Message</CardTitle>
              <CardDescription>
                Fill out the form below and we'll get back to you as soon as possible.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      maxLength={100}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      maxLength={255}
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone (Optional)</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (234) 567-890"
                      maxLength={20}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject (Optional)</Label>
                    <Input
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="How can we help?"
                      maxLength={200}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">
                    Message <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us more about your inquiry..."
                    rows={6}
                    maxLength={2000}
                    required
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {formData.message.length}/2000 characters
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <SharedFooter />
    </div>
  );
};

export default ContactPage;
