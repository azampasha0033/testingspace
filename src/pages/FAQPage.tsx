import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { MessageCircle } from 'lucide-react';
import { SharedHeader } from '@/components/SharedHeader';
import { SharedFooter } from '@/components/SharedFooter';

const FAQPage = () => {
  const navigate = useNavigate();

  const faqCategories = [
    {
      category: 'Getting Started',
      questions: [
        {
          question: 'How do I get started with the platform?',
          answer: 'Simply sign up for an account, choose your plan, scan the QR code to connect your WhatsApp Business account, and you\'re ready to start managing your conversations and automations.',
        },
        {
          question: 'Do I need a WhatsApp Business account?',
          answer: 'Yes, you need a WhatsApp Business or WhatsApp Business API account to use our platform. If you don\'t have one, we can guide you through the setup process.',
        },
        {
          question: 'How long does setup take?',
          answer: 'Setup typically takes less than 5 minutes. Once you scan the QR code and connect your account, you can immediately start using all features.',
        },
      ],
    },
    {
      category: 'Features & Functionality',
      questions: [
        {
          question: 'Can I automate responses to common questions?',
          answer: 'Yes! Our flow builder allows you to create automated response flows for FAQs, greetings, and common inquiries. You can set up keyword-based triggers and build conversation trees without any coding.',
        },
        {
          question: 'How does the multi-agent dashboard work?',
          answer: 'The multi-agent dashboard allows multiple team members to manage conversations simultaneously. You can assign chats to specific agents, transfer conversations, and track team performance in real-time.',
        },
        {
          question: 'Can I schedule messages in advance?',
          answer: 'Absolutely! You can schedule individual messages or bulk broadcasts to be sent at specific times, perfect for promotions, reminders, or announcements.',
        },
        {
          question: 'What kind of analytics do you provide?',
          answer: 'We provide comprehensive analytics including message delivery rates, read rates, response times, conversation volumes, agent performance metrics, and campaign effectiveness reports.',
        },
      ],
    },
    {
      category: 'Pricing & Billing',
      questions: [
        {
          question: 'What\'s included in each plan?',
          answer: 'All plans include core features like automated responses, flow builder, multi-agent dashboard, and analytics. Higher-tier plans offer more messages, additional agents, and advanced features. Check our pricing page for detailed comparisons.',
        },
        {
          question: 'Can I upgrade or downgrade my plan?',
          answer: 'Yes, you can change your plan at any time. Upgrades take effect immediately, while downgrades are applied at the start of your next billing cycle.',
        },
        {
          question: 'What happens if I exceed my message limit?',
          answer: 'You\'ll receive notifications as you approach your limit. You can upgrade your plan or purchase additional message credits to continue sending without interruption.',
        },
        {
          question: 'Do you offer refunds?',
          answer: 'We offer a satisfaction guarantee. If you\'re not happy with our service within the first 14 days, contact our support team for a full refund.',
        },
      ],
    },
    {
      category: 'Security & Compliance',
      questions: [
        {
          question: 'Is my data secure?',
          answer: 'Yes, we use industry-standard encryption for data transmission and storage. All data is encrypted at rest and in transit, and we comply with GDPR and other major data protection regulations.',
        },
        {
          question: 'Who has access to my conversations?',
          answer: 'Only authorized users in your organization can access your conversations. We never share your data with third parties and provide detailed access controls for team management.',
        },
        {
          question: 'Are you GDPR compliant?',
          answer: 'Yes, we are fully GDPR compliant. We provide tools for data export, deletion requests, and privacy management to help you meet your compliance obligations.',
        },
      ],
    },
    {
      category: 'Technical Support',
      questions: [
        {
          question: 'What kind of support do you offer?',
          answer: 'We provide email support for all users, with priority support and dedicated account managers available for higher-tier plans. Our knowledge base and video tutorials are available 24/7.',
        },
        {
          question: 'What are your support hours?',
          answer: 'Email support is available 24/7 with response times based on your plan level. Priority support customers receive responses within 2 hours during business hours.',
        },
        {
          question: 'Do you provide training?',
          answer: 'Yes! We offer comprehensive video tutorials, documentation, and live onboarding sessions for new customers. Custom training sessions are available for enterprise clients.',
        },
        {
          question: 'What if I encounter a technical issue?',
          answer: 'Contact our support team immediately through the in-app chat or email. We\'ll work quickly to diagnose and resolve any issues. Most problems are resolved within a few hours.',
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>FAQ - ChatasBot WhatsApp Automation</title>
        <meta name="description" content="Find answers to common questions about ChatasBot WhatsApp automation platform. Learn about features, pricing, security, and technical support." />
        <meta name="keywords" content="WhatsApp automation FAQ, ChatasBot questions, WhatsApp Business help, automation support" />
        <link rel="canonical" href="https://chatasbot.com/faq" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:title" content="FAQ - ChatasBot WhatsApp Automation" />
        <meta property="og:description" content="Find answers to common questions about ChatasBot WhatsApp automation platform." />
        <meta property="og:url" content="https://chatasbot.com/faq" />
        <meta property="og:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:title" content="FAQ - ChatasBot WhatsApp Automation" />
        <meta name="twitter:description" content="Find answers to common questions about ChatasBot WhatsApp automation platform." />
        <meta name="twitter:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
      </Helmet>

      {/* Schema Markup for FAQ Page */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqCategories.flatMap(category => 
            category.questions.map(q => ({
              "@type": "Question",
              "name": q.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": q.answer
              }
            }))
          )
        })}
      </script>

      {/* Organization Schema */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "url": "https://chatasbot.com",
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
              "name": "FAQ",
              "item": "https://chatasbot.com/faq"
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
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Find answers to common questions about our platform, features, and services.
          </p>
        </div>

        {/* FAQ Categories */}
        <div className="max-w-4xl mx-auto space-y-8">
          {faqCategories.map((category, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="text-2xl">{category.category}</CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {category.questions.map((item, qIndex) => (
                    <AccordionItem key={qIndex} value={`item-${index}-${qIndex}`}>
                      <AccordionTrigger className="text-left">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Support Section */}
        <div className="mt-16 text-center">
          <Card className="max-w-2xl mx-auto bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <MessageCircle className="h-12 w-12 text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Still have questions?</h2>
              <p className="text-muted-foreground mb-6">
                Can't find the answer you're looking for? Our support team is here to help.
              </p>
              <Button onClick={() => navigate('/contact')}>
                Contact Support
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <SharedFooter />
    </div>
  );
};

export default FAQPage;
