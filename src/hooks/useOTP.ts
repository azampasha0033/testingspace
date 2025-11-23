
import { useState } from 'react';
import { otpService, OTPSendPayload, OTPVerifyPayload } from '@/services/otpService';

export const useOTP = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendOTP = async (clientId: string, phone: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const payload: OTPSendPayload = {
        clientId,
        phone
      };

      const response = await otpService.sendOTP(payload);
      
      if (response.data.success) {
        return {
          success: true,
          message: response.data.message || 'OTP sent successfully',
          data: response.data.data
        };
      } else {
        setError(response.data.error || 'Failed to send OTP');
        return {
          success: false,
          error: response.data.error || 'Failed to send OTP'
        };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOTP = async (phone: string, code: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const payload: OTPVerifyPayload = {
        phone,
        code
      };

      const response = await otpService.verifyOTP(payload);
      
      if (response.data.success) {
        return {
          success: true,
          message: response.data.message || 'OTP verified successfully',
          data: response.data.data
        };
      } else {
        setError(response.data.error || 'Invalid OTP code');
        return {
          success: false,
          error: response.data.error || 'Invalid OTP code'
        };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Network error occurred';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    sendOTP,
    verifyOTP,
    isLoading,
    error,
    clearError: () => setError(null)
  };
};
