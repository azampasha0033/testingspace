import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Heart, Zap, Users, TrendingUp, Globe } from 'lucide-react';
import { SharedHeader } from '@/components/SharedHeader';
import { SharedFooter } from '@/components/SharedFooter';

const AboutPage = () => {
  const navigate = useNavigate();

  const values = [
    {
      icon: Target,
      title: 'Customer-Centric',
      description: 'We put our customers first, building solutions that truly solve their communication challenges.',
    },
    {
      icon: Zap,
      title: 'Innovation',
      description: 'We continuously innovate to stay ahead of the curve and provide cutting-edge automation tools.',
    },
    {
      icon: Heart,
      title: 'Reliability',
      description: 'We deliver dependable service with 99.9% uptime so your business never misses a message.',
    },
    {
      icon: Globe,
      title: 'Accessibility',
      description: 'We make powerful automation accessible to businesses of all sizes, from startups to enterprises.',
    },
  ];

  const team = [
    {
      name: 'Sarah Johnson',
      role: 'CEO & Founder',
      description: 'Former tech lead with 15 years of experience in messaging platforms and customer engagement.',
    },
    {
      name: 'Michael Chen',
      role: 'CTO',
      description: 'Engineering expert specializing in scalable infrastructure and real-time communication systems.',
    },
    {
      name: 'Emily Rodriguez',
      role: 'Head of Product',
      description: 'Product strategist focused on creating intuitive solutions for business automation.',
    },
    {
      name: 'David Kumar',
      role: 'Head of Customer Success',
      description: 'Dedicated to ensuring every customer achieves their business goals with our platform.',
    },
  ];

  const stats = [
    { number: '50K+', label: 'Active Businesses' },
    { number: '100M+', label: 'Messages Delivered' },
    { number: '150+', label: 'Countries Served' },
    { number: '99.9%', label: 'Uptime SLA' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>About Us - ChatasBot WhatsApp Automation</title>
        <meta name="description" content="Learn about ChatasBot's mission to help businesses build better customer relationships through intelligent WhatsApp automation. Serving 50,000+ businesses worldwide." />
        <meta name="keywords" content="about ChatasBot, WhatsApp automation company, business messaging platform, customer engagement solution" />
        <link rel="canonical" href="https://chatasbot.com/about" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:title" content="About Us - ChatasBot WhatsApp Automation" />
        <meta property="og:description" content="Learn about ChatasBot's mission to help businesses build better customer relationships through intelligent WhatsApp automation." />
        <meta property="og:url" content="https://chatasbot.com/about" />
        <meta property="og:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:title" content="About Us - ChatasBot" />
        <meta name="twitter:description" content="Learn about ChatasBot's mission to help businesses build better customer relationships through intelligent WhatsApp automation." />
        <meta name="twitter:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
      </Helmet>

      {/* Schema Markup for About Page */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "name": "About ChatasBot",
          "description": "Learn about ChatasBot's mission to help businesses build better customer relationships through intelligent WhatsApp automation.",
          "mainEntity": {
            "@type": "Organization",
            "name": "ChatasBot",
            "url": "https://chatasbot.com",
            "foundingDate": "2020",
            "description": "WhatsApp automation platform serving over 50,000 businesses across 150 countries",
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
              "name": "About",
              "item": "https://chatasbot.com/about"
            }
          ]
        })}
      </script>
      
      {/* Shared Header with Promo Banner */}
      <SharedHeader />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About Us</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            We're on a mission to help businesses build better customer relationships through intelligent WhatsApp automation.
          </p>
        </div>

        {/* Story Section */}
        <div className="max-w-4xl mx-auto mb-20">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Our Story</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                Founded in 2020, our platform was born from a simple observation: businesses were struggling to manage the growing volume of customer conversations on WhatsApp. While WhatsApp had become the preferred channel for customer communication, most businesses were still handling everything manually.
              </p>
              <p>
                We saw an opportunity to change that. Our founders, who had spent years building messaging platforms at scale, came together to create a solution that would make WhatsApp automation accessible to businesses of all sizes.
              </p>
              <p>
                Today, we serve over 50,000 businesses across 150 countries, helping them automate responses, manage teams, and build better customer relationships. From small local businesses to large enterprises, our platform scales to meet the unique needs of each customer.
              </p>
              <p>
                But we're just getting started. We continue to innovate, adding new features and capabilities that help businesses communicate more effectively and efficiently with their customers.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center">
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-primary mb-2">{stat.number}</div>
                <p className="text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Mission Section */}
        <div className="max-w-4xl mx-auto mb-20">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-3xl flex items-center gap-2">
                <Target className="h-8 w-8 text-primary" />
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg text-muted-foreground">
                To empower businesses worldwide with intelligent automation tools that transform how they communicate with customers on WhatsApp. We believe every business should have access to enterprise-grade messaging capabilities, regardless of their size or technical expertise.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Values Section */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card key={index}>
                <CardHeader>
                  <value.icon className="h-10 w-10 text-primary mb-4" />
                  <CardTitle>{value.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>


        {/* CTA Section */}
        <div className="text-center">
          <Card className="max-w-3xl mx-auto bg-primary/5 border-primary/20">
            <CardContent className="pt-8 pb-8">
              <TrendingUp className="h-12 w-12 text-primary mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-4">Join Thousands of Growing Businesses</h2>
              <p className="text-muted-foreground mb-6">
                Start automating your WhatsApp communications today and focus on what matters most—growing your business.
              </p>
              <Button size="lg" onClick={() => navigate('/signup')}>
                Get Started Free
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

export default AboutPage;
