
import { Helmet } from 'react-helmet-async';
import { LandingPage as LandingPageComponent } from '@/components/LandingPage';

const LandingPage = () => {
  return (
    <>
      <Helmet>
  {/* ===== Basic Meta Tags ===== */}
  <title>ChatasBot - WhatsApp Automation Platform | No Meta API Needed</title>
  <meta
    name="description"
    content="ChatasBot is your all-in-one WhatsApp commerce assistant that helps businesses manage agents, customer queries, and chats effortlessly. Automate replies, organize conversations, and streamline your sales communication — all from one powerful dashboard. Start now! — no Meta API required."
  />
  <meta
    name="keywords"
    content="WhatsApp automation, WhatsApp chatbot, WhatsApp campaigns, WhatsApp business automation, chatbot builder, WhatsApp API alternative"
  />
  <link rel="canonical" href="https://chatasbot.com/" />
  <meta name="robots" content="index, follow" />
  <meta name="author" content="ChatasBot" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  {/* ===== Open Graph (Facebook / LinkedIn) ===== */}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="ChatasBot" />
  <meta
    property="og:title"
    content="ChatasBot - WhatsApp Automation Platform | No Meta API Needed"
  />
  <meta
    property="og:description"
    content="ChatasBot is your all-in-one WhatsApp commerce assistant that helps businesses manage agents, customer queries, and chats effortlessly. Automate replies, organize conversations, and streamline your sales communication — all from one powerful dashboard. Start now! — no Meta API required."
  />
  <meta property="og:url" content="https://chatasbot.com/" />
  <meta property="og:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="en_US" />

  {/* ===== Twitter Card ===== */}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@chatasbot" />
  <meta
    name="twitter:title"
    content="ChatasBot - WhatsApp Automation Platform | No Meta API Needed"
  />
  <meta
    name="twitter:description"
    content="ChatasBot is your all-in-one WhatsApp commerce assistant that helps businesses manage agents, customer queries, and chats effortlessly. Automate replies, organize conversations, and streamline your sales communication — all from one powerful dashboard. Start now! — no Meta API required."
  />
  <meta name="twitter:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />

  {/* ===== JSON-LD: Organization Schema ===== */}
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        "url": "https://chatasbot.com",
        "name": "ChatasBot",
        "logo": "https://chatasbot.com/assets/chatasbot-logo.png",
        "description":
          "ChatasBot is your all-in-one WhatsApp commerce assistant that helps businesses manage agents, customer queries, and chats effortlessly. Automate replies, organize conversations, and streamline your sales communication — all from one powerful dashboard. Start now! — no Meta API required.",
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
      }),
    }}
  />

  {/* ===== JSON-LD: Website Schema ===== */}
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "ChatasBot",
        "url": "https://chatasbot.com",
        "description":
          "ChatasBot is your all-in-one WhatsApp commerce assistant that helps businesses manage agents, customer queries, and chats effortlessly. Automate replies, organize conversations, and streamline your sales communication — all from one powerful dashboard. Start now! — no Meta API required.",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://chatasbot.com/search?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      }),
    }}
  />
</Helmet>
      <LandingPageComponent />
    </>
  );
};

export default LandingPage;
