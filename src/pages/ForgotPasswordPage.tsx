
import { useNavigate } from 'react-router-dom';
import { ForgotPasswordScreen } from '@/components/auth/ForgotPasswordScreen';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const handleSuccess = (identifier: string) => {
    localStorage.setItem('reset_identifier', identifier);
    navigate('/reset-password');
  };

  const handleBack = () => {
    navigate('/login');
  };

  return (
    <ForgotPasswordScreen
      onSuccess={handleSuccess}
      onBack={handleBack}
    />
  );
};

export default ForgotPasswordPage;
