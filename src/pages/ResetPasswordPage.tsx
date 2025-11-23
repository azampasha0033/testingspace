
import { useNavigate } from 'react-router-dom';
import { ResetPasswordScreen } from '@/components/auth/ResetPasswordScreen';

const ResetPasswordPage = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    localStorage.removeItem('reset_identifier');
    navigate('/login');
  };

  const handleBack = () => {
    navigate('/forgot-password');
  };

  const resetIdentifier = localStorage.getItem('reset_identifier') || '';

  return (
    <ResetPasswordScreen
      onSuccess={handleSuccess}
      onBack={handleBack}
      identifier={resetIdentifier}
    />
  );
};

export default ResetPasswordPage;
