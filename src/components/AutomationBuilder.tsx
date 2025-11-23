import React, { useState } from "react";
import { FlowTemplatesList } from "@/components/flow/FlowTemplatesList";
import { FlowCanvas } from "@/components/flow/FlowCanvas";
import { useFlows } from "@/hooks/useFlows";
import { useTemplates } from "@/hooks/useTemplates";
import { toast } from "@/hooks/use-toast";

interface FlowTemplate {
  _id: string;
  name: string;
  description: string;
  nodes: any[];
  edges: any[];
  status?: 'active' | 'draft';
  isActive: boolean;
}

export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, any>;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  data?: Record<string, any>;
  sourceHandle?: string | null;
  targetHandle?: string | null;
}

export interface Flow {
  _id?: string;
  clientId: string;
  name: string;
  status?: 'active' | 'draft';
  flowtype?: "orderflow" | "support" | "general" | string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const createEnhancedNexoraSampleFlow = (): Flow => ({
  clientId: "default",
  name: "Enhanced Nexora Customer Service Flow",
  isActive: false,
  nodes: [
    {
      id: "trigger-sample",
      type: "trigger",
      position: { x: 100, y: 50 },
      data: {
        label: "Greeting Trigger",
        type: "message_contains",
        config: {
          keywords: ["hi", "hello", "hey", "start"],
        },
      },
    },
    {
      id: "send-welcome",
      type: "send_message",
      position: { x: 100, y: 200 },
      data: {
        label: "Welcome Menu",
        message:
          "👋 Hi! Welcome to Nexora.\nHow can I assist you today? Please choose an option:\n\n1️⃣ Services\n2️⃣ Pricing\n3️⃣ Contact\n4️⃣ Support\n\nJust type 1, 2, 3, 4 or the option name!",
      },
    },
    {
      id: "wait-menu-choice",
      type: "wait_for_reply",
      position: { x: 100, y: 350 },
      data: {
        label: "Wait for Menu Choice",
        variableName: "menu_choice",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-main-menu",
      type: "route_by_keyword",
      position: { x: 100, y: 500 },
      data: {
        label: "Main Menu Router",
        routes: [
          {
            keywords: ["1", "services", "service", "what do you offer"],
            next: "send-services",
          },
          {
            keywords: ["2", "pricing", "price", "cost", "how much"],
            next: "send-pricing",
          },
          {
            keywords: ["3", "contact", "reach", "support team"],
            next: "send-contact",
          },
          {
            keywords: ["4", "support", "help", "assistance"],
            next: "send-help",
          },
        ],
        fallbackNext: "send-help",
      },
    },
    {
      id: "send-services",
      type: "send_message",
      position: { x: -300, y: 650 },
      data: {
        label: "Services Info",
        message:
          "🛠️ Our Services:\n\n1. 🌐 Web Development - Custom websites & web apps\n2. 📱 Mobile Apps - iOS & Android development\n3. 🤖 AI Solutions - Machine learning & automation\n4. ☁️ Cloud Services - Infrastructure & DevOps\n\n✨ What would you like to do next?\n1️⃣ Learn about Web Development\n2️⃣ Learn about Mobile Apps\n3️⃣ Learn about AI Solutions\n4️⃣ Learn about Cloud Services\n5️⃣ Get Pricing Information\n6️⃣ Contact our team\n🇲 Return to Main Menu",
      },
    },
    {
      id: "wait-services-response",
      type: "wait_for_reply",
      position: { x: -300, y: 800 },
      data: {
        label: "Wait for Service Choice",
        variableName: "service_choice",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-services",
      type: "route_by_keyword",
      position: { x: -300, y: 950 },
      data: {
        label: "Services Router",
        routes: [
          {
            keywords: ["1", "web", "website", "web development"],
            next: "send-web-details",
          },
          {
            keywords: ["2", "mobile", "app", "android", "ios"],
            next: "send-mobile-details",
          },
          {
            keywords: ["3", "ai", "artificial", "machine learning"],
            next: "send-ai-details",
          },
          {
            keywords: ["4", "cloud", "devops", "infrastructure"],
            next: "send-cloud-details",
          },
          {
            keywords: ["5", "pricing", "price", "cost"],
            next: "send-pricing",
          },
          {
            keywords: ["6", "contact", "talk", "call"],
            next: "send-contact",
          },
          {
            keywords: ["m", "menu", "main", "back"],
            next: "send-welcome",
          },
        ],
        fallbackNext: "ask-more-options",
      },
    },
    {
      id: "send-pricing",
      type: "send_message",
      position: { x: 100, y: 650 },
      data: {
        label: "Pricing Info",
        message:
          "💰 Our Pricing:\n\n• Web Development: Starting from $2,000\n• Mobile Apps: Starting from $5,000\n• AI Solutions: Starting from $3,000\n• Cloud Services: Starting from $500/month\n\n✨ What would you like to do next?\n1️⃣ Get Detailed Quote\n2️⃣ Contact our team\n3️⃣ Learn about Services\n🇲 Return to Main Menu",
      },
    },
    {
      id: "wait-pricing-response",
      type: "wait_for_reply",
      position: { x: 100, y: 800 },
      data: {
        label: "Wait for Pricing Response",
        variableName: "pricing_response",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-pricing",
      type: "route_by_keyword",
      position: { x: 100, y: 950 },
      data: {
        label: "Pricing Router",
        routes: [
          {
            keywords: ["1", "quote", "detailed", "estimate"],
            next: "send-quote-form",
          },
          {
            keywords: ["2", "contact", "talk", "call", "discuss"],
            next: "send-contact",
          },
          {
            keywords: ["3", "services", "learn", "more about"],
            next: "send-services",
          },
          {
            keywords: ["m", "menu", "main", "back"],
            next: "send-welcome",
          },
        ],
        fallbackNext: "ask-more-options",
      },
    },
    {
      id: "send-contact",
      type: "send_message",
      position: { x: 400, y: 650 },
      data: {
        label: "Contact Info",
        message:
          "📞 Contact Nexora:\n\n📧 Email: support@nexora.com\n☎️ Phone: +44 7877 180793\n💬 WhatsApp: +44 7877 180793\n🌐 Website: www.nexora.com\n\nAvailable: 9 AM - 6 PM GMT\n\n✨ What would you like to do next?\n1️⃣ Learn about our Services\n2️⃣ Get Pricing Information\n🇲 Return to Main Menu",
      },
    },
    {
      id: "wait-contact-response",
      type: "wait_for_reply",
      position: { x: 400, y: 800 },
      data: {
        label: "Wait for Contact Response",
        variableName: "contact_response",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-contact",
      type: "route_by_keyword",
      position: { x: 400, y: 950 },
      data: {
        label: "Contact Router",
        routes: [
          {
            keywords: ["1", "services", "what do you offer"],
            next: "send-services",
          },
          {
            keywords: ["2", "pricing", "price", "cost"],
            next: "send-pricing",
          },
          {
            keywords: ["m", "menu", "main", "back"],
            next: "send-welcome",
          },
          {
            keywords: ["thanks", "thank you", "bye"],
            next: "end-satisfied",
          },
        ],
        fallbackNext: "ask-more-options",
      },
    },
    {
      id: "send-help",
      type: "send_message",
      position: { x: 700, y: 650 },
      data: {
        label: "Help Message",
        message:
          "🆘 How can I help you?\n\nI can assist with:\n• 🛠️ Our Services\n• 💰 Pricing Information\n• 📞 Contact Details\n• 📋 Getting Quotes\n\n✨ What would you like to do next?\n1️⃣ Learn about our Services\n2️⃣ Get Pricing Information\n3️⃣ Contact our team\n🇲 Return to Main Menu",
      },
    },
    {
      id: "wait-help-response",
      type: "wait_for_reply",
      position: { x: 700, y: 800 },
      data: {
        label: "Wait for Help Response",
        variableName: "help_response",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-help",
      type: "route_by_keyword",
      position: { x: 700, y: 950 },
      data: {
        label: "Help Router",
        routes: [
          {
            keywords: ["1", "services", "what do you offer"],
            next: "send-services",
          },
          {
            keywords: ["2", "pricing", "price", "cost"],
            next: "send-pricing",
          },
          {
            keywords: ["3", "contact", "support"],
            next: "send-contact",
          },
          {
            keywords: ["m", "menu", "main", "back"],
            next: "send-welcome",
          },
        ],
        fallbackNext: "ask-more-options",
      },
    },
    {
      id: "ask-more-options",
      type: "send_message",
      position: { x: 100, y: 1200 },
      data: {
        label: "More Options",
        message:
          "🤔 What would you like to do?\n\n✨ What would you like to do next?\n1️⃣ Learn about our Services\n2️⃣ Get Pricing Information\n3️⃣ Contact our team\n4️⃣ End conversation\n\nType 1, 2, 3, 4 or the option name!",
      },
    },
    {
      id: "wait-more-response",
      type: "wait_for_reply",
      position: { x: 100, y: 1350 },
      data: {
        label: "Wait for More Options",
        variableName: "more_response",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-more",
      type: "route_by_keyword",
      position: { x: 100, y: 1500 },
      data: {
        label: "More Options Router",
        routes: [
          {
            keywords: ["1", "services", "service"],
            next: "send-services",
          },
          {
            keywords: ["2", "pricing", "price"],
            next: "send-pricing",
          },
          {
            keywords: ["3", "contact", "team"],
            next: "send-contact",
          },
          {
            keywords: ["4", "end", "bye", "finish"],
            next: "end-satisfied",
          },
        ],
        fallbackNext: "end-satisfied",
      },
    },
    {
      id: "send-quote-form",
      type: "send_message",
      position: { x: 100, y: 1650 },
      data: {
        label: "Quote Request",
        message:
          "📋 Get Your Custom Quote!\n\nFor a detailed quote, please contact us:\n📧 quotes@nexora.com\n☎️ +44 7877 180793\n🌐 Schedule consultation: www.nexora.com/consultation\n\n✨ What would you like to do next?\n1️⃣ Learn about our Services\n2️⃣ Contact our team\n🇲 Return to Main Menu",
      },
    },
    {
      id: "wait-quote-response",
      type: "wait_for_reply",
      position: { x: 100, y: 1800 },
      data: {
        label: "Wait for Quote Response",
        variableName: "quote_response",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-quote",
      type: "route_by_keyword",
      position: { x: 100, y: 1950 },
      data: {
        label: "Quote Router",
        routes: [
          {
            keywords: ["1", "services", "more", "learn"],
            next: "send-services",
          },
          {
            keywords: ["2", "contact", "talk"],
            next: "send-contact",
          },
          {
            keywords: ["m", "menu", "main", "back"],
            next: "send-welcome",
          },
          {
            keywords: ["no", "nothing", "thanks"],
            next: "end-satisfied",
          },
        ],
        fallbackNext: "end-satisfied",
      },
    },
    {
      id: "send-web-details",
      type: "send_message",
      position: { x: -600, y: 1200 },
      data: {
        label: "Web Development Details",
        message:
          "🌐 Web Development Services:\n\n✅ Custom Websites\n✅ E-commerce Platforms\n✅ Web Applications\n✅ CMS Development\n✅ API Integration\n\nStarting from $2,000\n\n✨ What would you like to do next?\n1️⃣ Get Pricing Information\n2️⃣ Contact our team\n3️⃣ Other services\n🇲 Return to Main Menu",
      },
    },
    {
      id: "send-mobile-details",
      type: "send_message",
      position: { x: -400, y: 1200 },
      data: {
        label: "Mobile App Details",
        message:
          "📱 Mobile App Development:\n\n✅ iOS Apps (Swift)\n✅ Android Apps (Kotlin)\n✅ Cross-platform (React Native)\n✅ App Store Optimization\n✅ Maintenance & Support\n\nStarting from $5,000\n\n✨ What would you like to do next?\n1️⃣ Get Pricing Information\n2️⃣ Contact our team\n3️⃣ Other services\n🇲 Return to Main Menu",
      },
    },
    {
      id: "send-ai-details",
      type: "send_message",
      position: { x: -200, y: 1200 },
      data: {
        label: "AI Solutions Details",
        message:
          "🤖 AI Solutions:\n\n✅ Machine Learning Models\n✅ Chatbots & Virtual Assistants\n✅ Data Analytics & Insights\n✅ Computer Vision\n✅ Natural Language Processing\n\nStarting from $3,000\n\n✨ What would you like to do next?\n1️⃣ Get Pricing Information\n2️⃣ Contact our team\n3️⃣ Other services\n🇲 Return to Main Menu",
      },
    },
    {
      id: "send-cloud-details",
      type: "send_message",
      position: { x: 0, y: 1200 },
      data: {
        label: "Cloud Services Details",
        message:
          "☁️ Cloud Services:\n\n✅ Cloud Migration\n✅ Infrastructure Management\n✅ DevOps & CI/CD\n✅ Security & Compliance\n✅ 24/7 Monitoring\n\nStarting from $500/month\n\n✨ What would you like to do next?\n1️⃣ Get Pricing Information\n2️⃣ Contact our team\n3️⃣ Other services\n🇲 Return to Main Menu",
      },
    },
    {
      id: "end-satisfied",
      type: "end",
      position: { x: 100, y: 2100 },
      data: {
        label: "End - Customer Satisfied",
        reason: "Information provided - Customer satisfied",
      },
    },
  ],
  edges: [
    { id: "e1", source: "trigger-sample", target: "send-welcome", type: "smoothstep" },
    { id: "e2", source: "send-welcome", target: "wait-menu-choice", type: "smoothstep" },
    { id: "e3", source: "wait-menu-choice", target: "route-main-menu", type: "smoothstep" },
    { id: "e4", source: "route-main-menu", target: "send-services", type: "smoothstep" },
    { id: "e5", source: "route-main-menu", target: "send-pricing", type: "smoothstep" },
    { id: "e6", source: "route-main-menu", target: "send-contact", type: "smoothstep" },
    { id: "e7", source: "route-main-menu", target: "send-help", type: "smoothstep" },
    { id: "e8", source: "send-services", target: "wait-services-response", type: "smoothstep" },
    { id: "e9", source: "wait-services-response", target: "route-services", type: "smoothstep" },
    { id: "e10", source: "route-services", target: "send-web-details", type: "smoothstep" },
    { id: "e11", source: "route-services", target: "send-mobile-details", type: "smoothstep" },
    { id: "e12", source: "route-services", target: "send-ai-details", type: "smoothstep" },
    { id: "e13", source: "route-services", target: "send-cloud-details", type: "smoothstep" },
    { id: "e14", source: "route-services", target: "send-pricing", type: "smoothstep" },
    { id: "e15", source: "route-services", target: "send-contact", type: "smoothstep" },
    { id: "e16", source: "route-services", target: "send-welcome", type: "smoothstep" },
    { id: "e17", source: "route-services", target: "ask-more-options", type: "smoothstep" },
    { id: "e18", source: "send-web-details", target: "ask-more-options", type: "smoothstep" },
    { id: "e19", source: "send-mobile-details", target: "ask-more-options", type: "smoothstep" },
    { id: "e20", source: "send-ai-details", target: "ask-more-options", type: "smoothstep" },
    { id: "e21", source: "send-cloud-details", target: "ask-more-options", type: "smoothstep" },
    { id: "e22", source: "send-pricing", target: "wait-pricing-response", type: "smoothstep" },
    { id: "e23", source: "wait-pricing-response", target: "route-pricing", type: "smoothstep" },
    { id: "e24", source: "route-pricing", target: "send-quote-form", type: "smoothstep" },
    { id: "e25", source: "route-pricing", target: "send-contact", type: "smoothstep" },
    { id: "e26", source: "route-pricing", target: "send-services", type: "smoothstep" },
    { id: "e27", source: "route-pricing", target: "send-welcome", type: "smoothstep" },
    { id: "e28", source: "route-pricing", target: "ask-more-options", type: "smoothstep" },
    { id: "e29", source: "send-quote-form", target: "wait-quote-response", type: "smoothstep" },
    { id: "e30", source: "wait-quote-response", target: "route-quote", type: "smoothstep" },
    { id: "e31", source: "route-quote", target: "send-services", type: "smoothstep" },
    { id: "e32", source: "route-quote", target: "send-contact", type: "smoothstep" },
    { id: "e33", source: "route-quote", target: "send-welcome", type: "smoothstep" },
    { id: "e34", source: "route-quote", target: "end-satisfied", type: "smoothstep" },
    { id: "e35", source: "send-contact", target: "wait-contact-response", type: "smoothstep" },
    { id: "e36", source: "wait-contact-response", target: "route-contact", type: "smoothstep" },
    { id: "e37", source: "route-contact", target: "send-services", type: "smoothstep" },
    { id: "e38", source: "route-contact", target: "send-pricing", type: "smoothstep" },
    { id: "e39", source: "route-contact", target: "send-welcome", type: "smoothstep" },
    { id: "e40", source: "route-contact", target: "end-satisfied", type: "smoothstep" },
    { id: "e41", source: "route-contact", target: "ask-more-options", type: "smoothstep" },
    { id: "e42", source: "send-help", target: "wait-help-response", type: "smoothstep" },
    { id: "e43", source: "wait-help-response", target: "route-help", type: "smoothstep" },
    { id: "e44", source: "route-help", target: "send-services", type: "smoothstep" },
    { id: "e45", source: "route-help", target: "send-pricing", type: "smoothstep" },
    { id: "e46", source: "route-help", target: "send-contact", type: "smoothstep" },
    { id: "e47", source: "route-help", target: "send-welcome", type: "smoothstep" },
    { id: "e48", source: "route-help", target: "ask-more-options", type: "smoothstep" },
    { id: "e49", source: "ask-more-options", target: "wait-more-response", type: "smoothstep" },
    { id: "e50", source: "wait-more-response", target: "route-more", type: "smoothstep" },
    { id: "e51", source: "route-more", target: "send-services", type: "smoothstep" },
    { id: "e52", source: "route-more", target: "send-pricing", type: "smoothstep" },
    { id: "e53", source: "route-more", target: "send-contact", type: "smoothstep" },
    { id: "e54", source: "route-more", target: "end-satisfied", type: "smoothstep" },
  ],
});

const createOrderFlow = (): Flow => ({
  clientId: "690c65fd643b428a8c4032c3",
  name: "Sample Order Management Flow",
  status: "active",
  flowtype: "orderflow",
  isActive: false,
  nodes: [
    {
      id: "trigger-order",
      type: "trigger",
      position: { x: -71.47339886547991, y: -123.24116586409309 },
      data: {
        label: "Order Received",
        type: "message_contains",
        config: {
          keywords: ["order", "buy", "purchase", "shop"],
        },
      },
    },
    {
      id: "send-catalog",
      type: "send_message",
      position: { x: -241.17903073234663, y: 64.76582460609058 },
      data: {
        label: "Browse Catalog",
        message:
          "🛍️ Welcome to our store!\n\nPlease browse our product catalog and select items you'd like to order.\n\nReply with product names or IDs to add items to your cart.\n\nType 'done' when you're ready to proceed with checkout.",
      },
    },
    {
      id: "ask-name",
      type: "send_message",
      position: { x: 100, y: 500 },
      data: {
        label: "Request Customer Name",
        message: "📝 Great! Now let's get your details.\n\nWhat is your full name?",
      },
    },
    {
      id: "wait-name",
      type: "wait_for_reply",
      position: { x: 100, y: 650 },
      data: {
        label: "Wait for Name",
        variableName: "customer_name",
        timeoutSeconds: 300,
      },
    },
    {
      id: "validate-name",
      type: "validate_input",
      position: { x: 100, y: 800 },
      data: {
        label: "Validate Name",
        variableName: "customer_name",
        errorMessage: "❌ Please enter a valid name (minimum 2 characters).",
        retryNodeId: "ask-name",
        validationType: "length",
        validationConfig: {
          minLength: 2,
          maxLength: 50
        }
      },
    },
    {
      id: "ask-email",
      type: "send_message",
      position: { x: 100, y: 950 },
      data: {
        label: "Request Email",
        message: "📧 Thank you! What is your email address?",
      },
    },
    {
      id: "wait-email",
      type: "wait_for_reply",
      position: { x: 100, y: 1100 },
      data: {
        label: "Wait for Email",
        variableName: "customer_email",
        timeoutSeconds: 300,
      },
    },
    {
      id: "validate-email",
      type: "validate_input",
      position: { x: 100, y: 1250 },
      data: {
        label: "Validate Email",
        variableName: "customer_email",
        validationType: "email",
        errorMessage: "❌ Please enter a valid email address (e.g., user@example.com).",
        retryNodeId: "ask-email"
      },
    },
    {
      id: "ask-phone",
      type: "send_message",
      position: { x: 100, y: 1400 },
      data: {
        label: "Request Phone",
        message: "📱 What is your phone number?",
      },
    },
    {
      id: "wait-phone",
      type: "wait_for_reply",
      position: { x: 100, y: 1550 },
      data: {
        label: "Wait for Phone",
        variableName: "customer_phone",
        timeoutSeconds: 300,
      },
    },
    {
      id: "validate-phone",
      type: "validate_input",
      position: { x: 100, y: 1700 },
      data: {
        label: "Validate Phone",
        variableName: "customer_phone",
        validationType: "phone",
        errorMessage: "❌ Please enter a valid phone number (minimum 8 digits).",
        retryNodeId: "ask-phone"
      },
    },
    {
      id: "ask-address",
      type: "send_message",
      position: { x: 100, y: 1850 },
      data: {
        label: "Request Delivery Address",
        message: "📍 What is your delivery address?\n\nPlease provide complete address including street, city, and postal code.",
      },
    },
    {
      id: "wait-address",
      type: "wait_for_reply",
      position: { x: 100, y: 2000 },
      data: {
        label: "Wait for Address",
        variableName: "delivery_address",
        timeoutSeconds: 300,
      },
    },
    {
      id: "validate-address",
      type: "validate_input",
      position: { x: 100, y: 2150 },
      data: {
        label: "Validate Address",
        variableName: "delivery_address",
        validationType: "address",
        errorMessage: "❌ Please enter a complete delivery address (minimum 10 characters).",
        retryNodeId: "ask-address"
      },
    },
    {
      id: "ask-special-instructions",
      type: "send_message",
      position: { x: 100, y: 2300 },
      data: {
        label: "Ask for Special Instructions",
        message: "💬 Any special instructions or requests for your order?\n\nType 'none' if you don't have any.",
      },
    },
    {
      id: "wait-instructions",
      type: "wait_for_reply",
      position: { x: 100, y: 2450 },
      data: {
        label: "Wait for Instructions",
        variableName: "special_instructions",
        timeoutSeconds: 300,
      },
    },
    {
      id: "show-summary",
      type: "order_summary",
      position: { x: 100, y: 2600 },
      data: {
        label: "Order Summary",
        message: "📋 Here's your order summary:\n\n",
        confirmKeywords: ["confirm", "yes", "proceed"],
        editKeywords: ["edit", "change", "modify"],
        editNodeId: "ask-name",
      },
    },
    {
      id: "wait-summary-response",
      type: "wait_for_reply",
      position: { x: 100, y: 2750 },
      data: {
        label: "Wait for Confirmation",
        variableName: "summary_response",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-summary",
      type: "route_by_keyword",
      position: { x: 100, y: 2900 },
      data: {
        label: "Route Summary Response",
        routes: [
          {
            keywords: ["confirm", "yes", "proceed", "ok"],
            next: "ask-payment-method",
          },
          {
            keywords: ["edit", "change", "modify"],
            next: "ask-name",
          },
        ],
        fallbackNext: "show-summary",
      },
    },
    {
      id: "ask-payment-method",
      type: "send_message",
      position: { x: 100, y: 3050 },
      data: {
        label: "Payment Method Selection",
        message:
          "💳 Please select your payment method:\n\n1️⃣ Cash on Delivery\n2️⃣ Pay Now (via WhatsApp)\n\nReply with 1 or 2 to select your preferred payment method.",
      },
    },
    {
      id: "wait-payment-choice",
      type: "wait_for_reply",
      position: { x: 100, y: 3200 },
      data: {
        label: "Wait for Payment Method",
        variableName: "payment_method",
        timeoutSeconds: 300,
      },
    },
    {
      id: "route-payment",
      type: "route_by_keyword",
      position: { x: 100, y: 3350 },
      data: {
        label: "Route Payment Method",
        routes: [
          {
            keywords: ["1", "cash", "cod", "cash on delivery"],
            next: "confirm-cod",
          },
          {
            keywords: ["2", "pay now", "payment", "whatsapp"],
            next: "send-payment-link",
          },
        ],
        fallbackNext: "ask-payment-method",
      },
    },
    {
      id: "confirm-cod",
      type: "send_message",
      position: { x: -200, y: 3500 },
      data: {
        label: "Confirm Cash on Delivery",
        message:
          "✅ Order Confirmed!\n\n💰 Payment Method: Cash on Delivery\n\nYour order has been placed successfully. You will pay when you receive your items.",
      },
    },
    {
      id: "send-payment-link",
      type: "send_message",
      position: { x: 400, y: 3500 },
      data: {
        label: "Send Payment Link",
        message:
          "💳 Please proceed with payment:\n\n[Payment link will be sent here]\n\nOnce payment is confirmed, your order will be processed immediately.",
      },
    },
    {
      id: "show-tracking",
      type: "order_tracking",
      position: { x: 100, y: 3700 },
      data: {
        label: "Order Tracking",
        message: "📦 Your order is confirmed!\n\n",
        trackingVariable: "tracking_id",
        statusMessage: "We will keep you updated on your order status via WhatsApp.",
      },
    },
    {
      id: "end-order-complete",
      type: "end",
      position: { x: 100, y: 3900 },
      data: {
        label: "Order Complete",
        reason: "Order placed successfully with tracking",
      },
    },
    {
      id: "wait_for_reply-1763716404767",
      type: "wait_for_reply",
      position: { x: 219.5034332971743, y: 144.08082571451502 },
      data: {
        variableName: "",
        timeoutSeconds: 60,
        label: "Wait for Reply"
      },
    },
    {
      id: "validate_input-1763718826762",
      type: "validate_input",
      position: { x: 396.63360050595145, y: 315.7545134980427 },
      data: {
        label: "Validate Order",
        variableName: "validate_order",
        validationType: "order",
        errorMessage: "❌ Please Send a valid Order from Catalog",
        retryNodeId: ""
      },
    },
  ],
  edges: [
    { id: "e1", source: "trigger-order", target: "send-catalog", type: "smoothstep" },
    { id: "e4", source: "ask-name", target: "wait-name", type: "smoothstep" },
    { id: "e5", source: "wait-name", target: "validate-name", type: "smoothstep" },
    { id: "e6", source: "validate-name", target: "ask-email", type: "smoothstep" },
    { id: "e7", source: "validate-name", target: "ask-name", type: "smoothstep" },
    { id: "e8", source: "ask-email", target: "wait-email", type: "smoothstep" },
    { id: "e9", source: "wait-email", target: "validate-email", type: "smoothstep" },
    { id: "e10", source: "validate-email", target: "ask-phone", type: "smoothstep" },
    { id: "e11", source: "validate-email", target: "ask-email", type: "smoothstep" },
    { id: "e12", source: "ask-phone", target: "wait-phone", type: "smoothstep" },
    { id: "e13", source: "wait-phone", target: "validate-phone", type: "smoothstep" },
    { id: "e14", source: "validate-phone", target: "ask-address", type: "smoothstep" },
    { id: "e15", source: "validate-phone", target: "ask-phone", type: "smoothstep" },
    { id: "e16", source: "ask-address", target: "wait-address", type: "smoothstep" },
    { id: "e17", source: "wait-address", target: "validate-address", type: "smoothstep" },
    { id: "e18", source: "validate-address", target: "ask-special-instructions", type: "smoothstep" },
    { id: "e19", source: "validate-address", target: "ask-address", type: "smoothstep" },
    { id: "e20", source: "ask-special-instructions", target: "wait-instructions", type: "smoothstep" },
    { id: "e21", source: "wait-instructions", target: "show-summary", type: "smoothstep" },
    { id: "e22", source: "show-summary", target: "wait-summary-response", type: "smoothstep" },
    { id: "e23", source: "wait-summary-response", target: "route-summary", type: "smoothstep" },
    { id: "e24", source: "route-summary", target: "ask-payment-method", type: "smoothstep" },
    { id: "e25", source: "route-summary", target: "ask-name", type: "smoothstep" },
    { id: "e26", source: "ask-payment-method", target: "wait-payment-choice", type: "smoothstep" },
    { id: "e27", source: "wait-payment-choice", target: "route-payment", type: "smoothstep" },
    { id: "e28", source: "route-payment", target: "confirm-cod", type: "smoothstep" },
    { id: "e29", source: "route-payment", target: "send-payment-link", type: "smoothstep" },
    { id: "e30", source: "confirm-cod", target: "show-tracking", type: "smoothstep" },
    { id: "e31", source: "send-payment-link", target: "show-tracking", type: "smoothstep" },
    { id: "e32", source: "show-tracking", target: "end-order-complete", type: "smoothstep" },
    { id: "esend-catalog-wait_for_reply-1763716404767", source: "send-catalog", target: "wait_for_reply-1763716404767", type: "smoothstep" },
    { id: "evalidate_input-1763718826762-ask-name", source: "validate_input-1763718826762", target: "ask-name", type: "smoothstep" },
    { id: "ewait_for_reply-1763716404767-validate_input-1763718826762", source: "wait_for_reply-1763716404767", target: "validate_input-1763718826762", type: "smoothstep" },
    { id: "evalidate_input-1763718826762-send-catalog", source: "validate_input-1763718826762", target: "send-catalog", type: "smoothstep" }
  ],
});

export const AutomationBuilder: React.FC = () => {
  const [currentView, setCurrentView] = useState<"list" | "canvas">("list");
  const [selectedFlow, setSelectedFlow] = useState<Flow | null>(null);
  const { flows, loading, createFlow, updateFlow, toggleFlowActive, deleteFlow } = useFlows();
  const { templates } = useTemplates();

  const handleCreateNew = () => {
    const newFlow: Flow = {
      clientId: "default",
      name: "New Flow",
      isActive: false,
      nodes: [
        {
          id: "start-1",
          type: "trigger",
          position: { x: 250, y: 50 },
          data: {
            label: "Start Here",
            type: "always",
            config: { keywords: [] },
          },
        },
      ],
      edges: [],
    };

    setSelectedFlow(newFlow);
    setCurrentView("canvas");
  };

  const handleCreateSample = () => {
    const sampleFlow = createEnhancedNexoraSampleFlow();
    setSelectedFlow(sampleFlow);
    setCurrentView("canvas");
  };

  const handleCreateOrderFlow = () => {
    const orderFlow = createOrderFlow();
    setSelectedFlow(orderFlow);
    setCurrentView("canvas");
  };

  const handleSelectFlow = (flow: Flow) => {
    setSelectedFlow(flow);
    setCurrentView("canvas");
  };

  const handleSaveFlow = (nodes: any[], edges: any[], name: string) => {
    if (selectedFlow) {
      if (selectedFlow._id) {
        // Update existing flow
        updateFlow({
          flowId: selectedFlow._id,
          payload: {
            clientId: "default",
            name,
            nodes,
            edges,
            isActive: selectedFlow.isActive,
          },
        });
      } else {
        // Create new flow
        createFlow({
          clientId: "default",
          name,
          nodes,
          edges,
          isActive: false,
        });
      }
    }
  };

  const handleToggleActive = () => {
    if (selectedFlow && selectedFlow._id) {
      const newActiveState = !selectedFlow.isActive;
      console.log("Toggling flow active state from", selectedFlow.isActive, "to", newActiveState);
      toggleFlowActive({
        flowId: selectedFlow._id,
        isActive: newActiveState,
      });
      // Update local state
      setSelectedFlow((prev) => (prev ? { ...prev, isActive: newActiveState } : null));
    }
  };

  const handleDeleteFlow = (flowId: string) => {
    console.log("Attempting to delete flow:", flowId);
    if (window.confirm("Are you sure you want to delete this flow?")) {
      deleteFlow(flowId);
    }
  };

  const handleBack = () => {
    setSelectedFlow(null);
    setCurrentView("list");
  };

  const handleGenerateAIFlow = async (instructions: string) => {
    // Placeholder for AI flow generation
    // This will parse the instructions and generate nodes/edges automatically
    toast({
      title: "AI Flow Generation",
      description: "This feature is coming soon! For now, please use the manual flow builder or templates.",
    });
    
    // TODO: Implement AI-powered flow generation
    // Example logic:
    // 1. Parse instructions for keywords (name, email, phone, validation, etc.)
    // 2. Generate appropriate nodes based on detected requirements
    // 3. Create edges to connect the nodes logically
    // 4. Apply validation rules automatically
    // 5. Create and save the flow
  };

  // Convert Flow[] to FlowTemplate[] for the list component
  const flowTemplates = flows.map(
    (flow): FlowTemplate => ({
      _id: flow._id || "",
      name: flow.name,
      description: `${flow.nodes.length} nodes, ${flow.edges.length} connections`,
      nodes: flow.nodes,
      edges: flow.edges,
      status: flow.status,
      isActive: flow.isActive || false,
    }),
  );

  if (currentView === "canvas" && selectedFlow) {
    return (
      <FlowCanvas
        initialNodes={selectedFlow.nodes}
        initialEdges={selectedFlow.edges}
        flowName={selectedFlow.name}
        status={selectedFlow.status}
        isActive={selectedFlow.isActive || false}
        templates={templates}
        onBack={handleBack}
        onSave={handleSaveFlow}
        onToggleActive={handleToggleActive}
      />
    );
  }

  return (
    <FlowTemplatesList
      flows={flowTemplates}
      onCreateNew={handleCreateNew}
      onCreateSample={handleCreateSample}
      onCreateOrderFlow={handleCreateOrderFlow}
      onSelectFlow={(flowTemplate) => {
        const originalFlow = flows.find((f) => f._id === flowTemplate._id);
        if (originalFlow) {
          handleSelectFlow(originalFlow);
        }
      }}
      onDeleteFlow={handleDeleteFlow}
      onToggleActive={(flowId: string, isActive: boolean) => {
        toggleFlowActive({ flowId, isActive });
      }}
      onGenerateAIFlow={handleGenerateAIFlow}
      loading={loading}
    />
  );
};
