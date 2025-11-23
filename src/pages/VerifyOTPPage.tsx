
import { useNavigate } from 'react-router-dom';
import { VerifyOTPScreen } from '@/components/auth/VerifyOTPScreen';
import { handlePostAuthRouting } from '@/utils/authFlow';

const VerifyOTPPage = () => {
  const navigate = useNavigate();

  const handleVerified = async (token: string, user: any) => {
    
    
    // Store user data
    localStorage.setItem('jwt', token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('user_id', user._id || user.id);
    
    // Use centralized routing logic
    await handlePostAuthRouting(user, navigate);
  };

  const handleBack = () => {
    navigate('/signup');
  };

  return (
    <VerifyOTPScreen
      onVerified={handleVerified}
      onBack={handleBack}
    />
  );
};

export default VerifyOTPPage;
