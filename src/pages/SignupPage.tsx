import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SignupScreen } from '@/components/auth/SignupScreen';

const SignupPage = () => {
  const navigate = useNavigate();

  const handleSignup = (phone: string) => {
    localStorage.setItem('pendingPhone', phone);
    navigate('/verify-otp');
  };

  const handleSwitchToLogin = () => {
    navigate('/login');
  };

  const signupSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Signup - ChatasBot",
    "description": "Create a new account on ChatasBot to get started with WhatsApp automation for your business.",
    "url": "https://chatasbot.com/signup",
    "mainEntity": {
      "@type": "WebApplication",
      "name": "ChatasBot",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Any"
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign Up - ChatasBot WhatsApp Automation Platform</title>
        <meta name="description" content="Create your free ChatasBot account and start automating WhatsApp conversations in minutes. No Meta API required. Connect your WhatsApp and grow your business." />
        <meta name="keywords" content="sign up, create account, ChatasBot registration, WhatsApp automation signup, free trial" />
        <link rel="canonical" href="https://chatasbot.com/signup" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:title" content="Sign Up - ChatasBot WhatsApp Automation" />
        <meta property="og:description" content="Create your free ChatasBot account and start automating WhatsApp conversations in minutes." />
        <meta property="og:url" content="https://chatasbot.com/signup" />
        <meta property="og:image" content="https://chatasbot.com/og-image.png" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:title" content="Sign Up - ChatasBot" />
        <meta name="twitter:description" content="Create your free ChatasBot account and start automating WhatsApp conversations in minutes." />
        <meta name="twitter:image" content="https://chatasbot.com/og-image.png" />
        
        <meta name="robots" content="noindex, nofollow" />
        
        <script type="application/ld+json">
          {JSON.stringify(signupSchema)}
        </script>
      </Helmet>
      <SignupScreen
        onSignup={handleSignup}
        onSwitchToLogin={handleSwitchToLogin}
      />
    </>
  );
};

export default SignupPage;
