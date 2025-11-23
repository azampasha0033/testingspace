import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import navLogo from '@/assets/chatasbot-nav-logo.png';

interface SharedHeaderProps {
  showPromoBanner?: boolean;
}

export const SharedHeader = ({ showPromoBanner = true }: SharedHeaderProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    window.location.href = "/login";
  };

  const handleFeaturesClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    
    if (location.pathname === '/') {
      // Already on home page, just scroll to features
      const featuresSection = document.getElementById('features');
      if (featuresSection) {
        featuresSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      // Navigate to home page, then scroll to features
      navigate('/');
      setTimeout(() => {
        const featuresSection = document.getElementById('features');
        if (featuresSection) {
          featuresSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  };

  return (
    <>
      {/* Promo Banner */}
      {showPromoBanner && (
        <div className="bg-gradient-to-r from-[#ff00cc] to-[#ffcc00] text-white py-2 px-4 text-center font-semibold text-sm sticky top-0 z-50">
          🎉 Use code <span className="font-bold px-2 py-1 bg-white/20 rounded">CHATBOT50</span> for 50% OFF! 🎉
        </div>
      )}

      {/* Navigation */}
      <nav className={`bg-white border-b border-border shadow-sm sticky ${showPromoBanner ? 'top-[40px]' : 'top-0'} z-40`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <img 
                src={navLogo} 
                alt="ChatasBot Logo Icon" 
                className="h-10 w-auto object-contain"
              />
              <span className="text-2xl font-bold text-gray-900">ChatasBot</span>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <button 
                onClick={handleFeaturesClick}
                className="text-gray-700 hover:text-[#25D366] font-medium transition-colors"
              >
                Features
              </button>
              <Link to="/pricing" className="text-gray-700 hover:text-[#25D366] font-medium transition-colors">
                Pricing
              </Link>
              <Link to="/about" className="text-gray-700 hover:text-[#25D366] font-medium transition-colors">
                About
              </Link>
              <Link to="/blog" className="text-gray-700 hover:text-[#25D366] font-medium transition-colors">
                Blog
              </Link>
              <Link to="/faq" className="text-gray-700 hover:text-[#25D366] font-medium transition-colors">
                FAQ
              </Link>
              <Link to="/contact" className="text-gray-700 hover:text-[#25D366] font-medium transition-colors">
                Contact
              </Link>
              <Button
                onClick={handleGetStarted}
                className="bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#25D366] text-white shadow-lg"
              >
                Get Started
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-gray-700" />
              ) : (
                <Menu className="w-6 h-6 text-gray-700" />
              )}
            </button>
          </div>

          {/* Mobile Navigation Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-200 bg-white">
              <div className="flex flex-col space-y-3">
                <button 
                  onClick={handleFeaturesClick}
                  className="text-left text-gray-700 hover:text-[#25D366] font-medium transition-colors px-4 py-2 hover:bg-gray-50 rounded-lg"
                >
                  Features
                </button>
                <Link 
                  to="/pricing" 
                  className="text-gray-700 hover:text-[#25D366] font-medium transition-colors px-4 py-2 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Pricing
                </Link>
                <Link 
                  to="/about" 
                  className="text-gray-700 hover:text-[#25D366] font-medium transition-colors px-4 py-2 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  About
                </Link>
                <Link 
                  to="/blog" 
                  className="text-gray-700 hover:text-[#25D366] font-medium transition-colors px-4 py-2 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Blog
                </Link>
                <Link 
                  to="/faq" 
                  className="text-gray-700 hover:text-[#25D366] font-medium transition-colors px-4 py-2 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  FAQ
                </Link>
                <Link 
                  to="/contact" 
                  className="text-gray-700 hover:text-[#25D366] font-medium transition-colors px-4 py-2 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Contact
                </Link>
                <Button
                  onClick={() => {
                    handleGetStarted();
                    setMobileMenuOpen(false);
                  }}
                  className="bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#25D366] text-white shadow-lg mx-4"
                >
                  Get Started
                </Button>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
};
