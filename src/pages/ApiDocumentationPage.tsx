import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Code, Copy, ExternalLink, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { getClientIdByRole } from '@/utils/roleUtils';
import { API_CONFIG } from '@/config/api';

const ApiDocumentationPage = () => {
  const navigate = useNavigate();
  const [copiedCode, setCopiedCode] = useState('');
  const [clientId, setClientId] = useState('your-client-id');

  useEffect(() => {
    // Get clientId from user session
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        const userClientId = getClientIdByRole(user);
        if (userClientId) {
          setClientId(userClientId);
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(label);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const codeExamples = {
    sendMessage: `curl -X POST "  ${API_CONFIG.API_DOC_BASE_URL}/send-message" \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: your-api-key-here" \
  -d '{
    "clientId": "${clientId}",
    "to": "1234567890",
    "type": "message",
    "message": "Hello from WhatsApp API!"
  }'`,

    scheduleMessage: `curl -X POST "  ${API_CONFIG.API_DOC_BASE_URL}/schedule" \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: your-api-key-here" \
  -d '{
    "clientId": "${clientId}",
    "message": "Scheduled message",
    "sendAt": "2025-08-27T12:51:00.016Z",
    "users": [
      {"chatId": "923037476019@c.us"},
      {"chatId": "923090230074@c.us"}
    ],
    "scheduleName": "Evening Promo"
  }'`,

    getChats: `curl -X GET "  ${API_CONFIG.API_DOC_BASE_URL}/chats/${clientId}" \
  -H "X-API-KEY: your-api-key-here"`,

    getMessages: `curl -X GET "  ${API_CONFIG.API_DOC_BASE_URL}/messages/${clientId}/chat-id-here" \
  -H "X-API-KEY: your-api-key-here"`
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>API Documentation - ChatasBot WhatsApp Automation</title>
        <meta name="description" content="Complete API documentation for ChatasBot WhatsApp automation platform. Learn how to integrate WhatsApp messaging, scheduling, and data access into your applications." />
        <meta name="keywords" content="WhatsApp API, messaging API, automation API, REST API documentation, WhatsApp integration" />
        <link rel="canonical" href="https://chatasbot.com/api-docs" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:title" content="API Documentation - ChatasBot" />
        <meta property="og:description" content="Complete API documentation for integrating WhatsApp messaging into your applications" />
        <meta property="og:url" content="https://chatasbot.com/api-docs" />
        <meta property="og:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:title" content="API Documentation - ChatasBot" />
        <meta name="twitter:description" content="Complete API documentation for integrating WhatsApp messaging into your applications" />
        <meta name="twitter:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
      </Helmet>

      {/* Organization Schema */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "TechArticle",
          "name": "ChatasBot API Documentation",
          "description": "Complete API documentation for ChatasBot WhatsApp automation platform",
          "url": "https://chatasbot.com/api-docs",
          "publisher": {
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
              "name": "API Documentation",
              "item": "https://chatasbot.com/api-docs"
            }
          ]
        })}
      </script>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center gap-4 mb-8">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              WhatsApp API Documentation
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mt-2">
              Complete guide to integrate WhatsApp messaging into your applications
            </p>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="messaging">Messaging</TabsTrigger>
            <TabsTrigger value="scheduling">Scheduling</TabsTrigger>
            <TabsTrigger value="data">Data Access</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Getting Started</CardTitle>
                  <CardDescription>
                    Learn how to authenticate and make your first API call
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Base URL</h4>
                    <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-sm">
                      {API_CONFIG.API_DOC_BASE_URL}
                    </code>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Authentication</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                      All API requests require authentication using the X-API-KEY header:
                    </p>
                    <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-sm block">
                      X-API-KEY: your-api-key-here
                    </code>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Response Format</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      All API responses are in JSON format with standard HTTP status codes.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Rate Limits</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    <div className="flex justify-between items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <span className="font-medium">Message Sending</span>
                      <Badge variant="secondary">10 requests/minute</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <span className="font-medium">Data Retrieval</span>
                      <Badge variant="secondary">60 requests/minute</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="messaging">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="w-5 h-5" />
                    Send Message
                  </CardTitle>
                  <CardDescription>
                    Send text messages, images, videos, and other media
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <Badge variant="default">POST</Badge>
                      <code className="ml-2 text-sm">/send-message</code>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(codeExamples.sendMessage, 'Send Message')}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copiedCode === 'Send Message' ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  
                  <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-sm overflow-x-auto">
                    <code>{codeExamples.sendMessage}</code>
                  </pre>

                  <div>
                    <h4 className="font-semibold mb-2">Parameters</h4>
                    <div className="space-y-2 text-sm">
                      <div><code>clientId</code> - Your client identifier</div>
                      <div><code>to</code> - Recipient phone number (E.164 format)</div>
                      <div><code>type</code> - Message type: message, image, video, audio, document, poll</div>
                      <div><code>message</code> - Text content (required for text messages)</div>
                      <div><code>mediaUrl</code> - URL for media files (required for media messages)</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="scheduling">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="w-5 h-5" />
                    Schedule Message
                  </CardTitle>
                  <CardDescription>
                    Schedule messages to be sent at a specific time
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <Badge variant="default">POST</Badge>
                      <code className="ml-2 text-sm">/schedule</code>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(codeExamples.scheduleMessage, 'Schedule Message')}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copiedCode === 'Schedule Message' ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  
                  <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-sm overflow-x-auto">
                    <code>{codeExamples.scheduleMessage}</code>
                  </pre>

                  <div>
                    <h4 className="font-semibold mb-2">Get Scheduled Messages</h4>
                    <div>
                      <Badge variant="outline">GET</Badge>
                      <code className="ml-2 text-sm">/schedule/summary?clientId={clientId}</code>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="data">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Data Retrieval APIs</CardTitle>
                  <CardDescription>
                    Access chat lists, messages, and other data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Code className="w-4 h-4" />
                      Get Chats
                    </h4>
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <Badge variant="secondary">GET</Badge>
                        <code className="ml-2 text-sm">/chats/{clientId}</code>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(codeExamples.getChats, 'Get Chats')}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        {copiedCode === 'Get Chats' ? 'Copied!' : 'Copy'}
                      </Button>
                    </div>
                    <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-sm overflow-x-auto">
                      <code>{codeExamples.getChats}</code>
                    </pre>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Code className="w-4 h-4" />
                      Get Messages
                    </h4>
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <Badge variant="secondary">GET</Badge>
                        <code className="ml-2 text-sm">/messages/{clientId}/chatId</code>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(codeExamples.getMessages, 'Get Messages')}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        {copiedCode === 'Get Messages' ? 'Copied!' : 'Copy'}
                      </Button>
                    </div>
                    <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-sm overflow-x-auto">
                      <code>{codeExamples.getMessages}</code>
                    </pre>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Subscription Details</h4>
                    <div>
                      <Badge variant="secondary">GET</Badge>
                      <code className="ml-2 text-sm">/subscriptions/details/{clientId}</code>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                      Get detailed subscription information including usage and remaining messages.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
            <CardDescription>
              Get support and access additional resources
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3 p-4 border rounded-lg">
                <ExternalLink className="w-5 h-5 text-blue-500" />
                <div>
                  <h4 className="font-semibold">Support Portal</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Access our help center and submit tickets
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 border rounded-lg">
                <Code className="w-5 h-5 text-green-500" />
                <div>
                  <h4 className="font-semibold">Code Examples</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    View more integration examples on GitHub
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ApiDocumentationPage;
