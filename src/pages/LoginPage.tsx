
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { LoginScreenAuth } from '@/components/auth/LoginScreenAuth';
import { AgentLoginScreen } from '@/components/auth/AgentLoginScreen';
import { handlePostAuthRouting } from '@/utils/authFlow';
import { authService } from '@/services/authService';
import { getClientIdByRole } from '@/utils/roleUtils';

const LoginPage = () => {
  const navigate = useNavigate();
  const [loginType, setLoginType] = useState<'user' | 'agent'>('user');

  const handleUserLogin = async (token: string, user: any) => {
    
    // Store user data
    localStorage.setItem('jwt', token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('user_id', user._id || user.id);
    localStorage.setItem('loginType', 'user');
    
    // Fetch and store API key using role-based clientId
    try {
      const clientId = getClientIdByRole(user);
      
      const apiKeyResponse = await authService.fetchApiKey(clientId);
      
      if (apiKeyResponse.status === 200 && apiKeyResponse.data.ok && apiKeyResponse.data.apiKey) {
        localStorage.setItem('apiKey', apiKeyResponse.data.apiKey);
      } else {
        // Don't prevent login flow, but silently handle issue
      }
    } catch (error) {
      // Don't prevent login flow, but handle issue silently
    }
    
    // Use centralized routing logic
    await handlePostAuthRouting(user, navigate);
  };

  const handleAgentLogin = async (token: string, agent: any) => {
    
    // All agent data storage is handled in AgentLoginScreen
    // Just use the routing logic for agents
    const agentUser = {
      ...agent,
      // Use clientId as the main identifier for routing logic
      _id: agent.clientId,
      id: agent.clientId
    };
    
    // Use centralized routing logic with clientId
    await handlePostAuthRouting(agentUser, navigate);
  };

  const handleSwitchToSignup = () => {
    navigate('/signup');
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const loginSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Login - ChatasBot",
    "description": "Login to your ChatasBot account to access WhatsApp automation tools and features.",
    "url": "https://chatasbot.com/login",
    "mainEntity": {
      "@type": "WebApplication",
      "name": "ChatasBot",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Any"
    }
  };

  if (loginType === 'agent') {
    return (
      <>
        <Helmet>
          <title>Agent Login - ChatasBot WhatsApp Automation</title>
          <meta name="description" content="Agent login portal for ChatasBot. Access your team dashboard to manage customer conversations and WhatsApp automation workflows." />
          <meta name="keywords" content="agent login, team login, ChatasBot agent portal, customer support login" />
          <link rel="canonical" href="https://chatasbot.com/login" />
          
          {/* Open Graph Meta Tags */}
          <meta property="og:type" content="website" />
          <meta property="og:site_name" content="ChatasBot" />
          <meta property="og:title" content="Agent Login - ChatasBot" />
          <meta property="og:description" content="Agent login portal for ChatasBot team members." />
          <meta property="og:url" content="https://chatasbot.com/login" />
          <meta property="og:image" content="https://chatasbot.com/og-image.png" />
          
          {/* Twitter Card Meta Tags */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:site" content="@chatasbot" />
          <meta name="twitter:title" content="Agent Login - ChatasBot" />
          <meta name="twitter:description" content="Agent login portal for ChatasBot team members." />
          <meta name="twitter:image" content="https://chatasbot.com/og-image.png" />
          
          <meta name="robots" content="noindex, nofollow" />
          
          <script type="application/ld+json">
            {JSON.stringify(loginSchema)}
          </script>
        </Helmet>
        <AgentLoginScreen
          onLogin={handleAgentLogin}
          onBackToUserLogin={() => setLoginType('user')}
        />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Login - ChatasBot WhatsApp Automation Platform</title>
        <meta name="description" content="Login to your ChatasBot account to access powerful WhatsApp automation tools, manage conversations, and grow your business with automated messaging." />
        <meta name="keywords" content="login, ChatasBot login, WhatsApp automation login, business messaging login" />
        <link rel="canonical" href="https://chatasbot.com/login" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:title" content="Login - ChatasBot WhatsApp Automation" />
        <meta property="og:description" content="Login to your ChatasBot account to access powerful WhatsApp automation tools." />
        <meta property="og:url" content="https://chatasbot.com/login" />
        <meta property="og:image" content="https://chatasbot.com/og-image.png" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:title" content="Login - ChatasBot" />
        <meta name="twitter:description" content="Login to your ChatasBot account to access powerful WhatsApp automation tools." />
        <meta name="twitter:image" content="https://chatasbot.com/og-image.png" />
        
        <meta name="robots" content="noindex, nofollow" />
        
        <script type="application/ld+json">
          {JSON.stringify(loginSchema)}
        </script>
      </Helmet>
      <LoginScreenAuth
        onLogin={handleUserLogin}
        onSwitchToSignup={handleSwitchToSignup}
        onForgotPassword={handleForgotPassword}
        onSwitchToAgentLogin={() => setLoginType('agent')}
      />
    </>
  );
};

export default LoginPage;
