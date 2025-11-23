import { Link } from 'react-router-dom';
import footerLogo from '@/assets/chatasbot-nav-logo.png';

export const SharedFooter = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <img 
              src={footerLogo} 
              alt="ChatasBot Logo" 
              className="h-24 w-auto object-contain"
            />
            <p className="text-gray-400 leading-relaxed">
              The complete WhatsApp Business automation platform for modern businesses who want to scale their
              customer communication.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-6">Product</h4>
            <ul className="space-y-3 text-gray-400">
              <li>
                <a href="/#features" className="hover:text-green-400 transition-colors">
                  Features
                </a>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-green-400 transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/api-docs" className="hover:text-green-400 transition-colors">
                  API Documentation
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-6">Support</h4>
            <ul className="space-y-3 text-gray-400">
              <li>
                <a
                  href="https://api.whatsapp.com/send?phone=+447877180793&text=hi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-green-400 transition-colors"
                >
                  Contact Support
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-green-400 transition-colors">
                  System Status
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-6">Company</h4>
            <ul className="space-y-3 text-gray-400">
              <li>
                <a href="https://www.nexora.llc" target="_blank" rel="noopener noreferrer" className="hover:text-green-400 transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <Link to="/blog" className="hover:text-green-400 transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-green-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; 2024 - 2027 Chat as Bot. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
