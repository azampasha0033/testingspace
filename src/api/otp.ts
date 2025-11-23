
import { API_CONFIG } from '@/config/api';

// Types for the API responses
interface OTPSendResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: any;
}

interface OTPVerifyResponse {
  ok: boolean;
  message?: string;
  error?: string;
  data?: any;
}

// Direct proxy functions that can be called from external apps
export const handleOTPSend = async (clientId: string, phone: string): Promise<OTPSendResponse> => {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}/otp/send`, {
      method: 'POST',
      headers: API_CONFIG.COMMON_HEADERS,
      body: JSON.stringify({
        clientId,
        phone
      })
    });

    const data = await response.json();
    
    return {
      success: data.success || false,
      message: data.message,
      error: data.error,
      data: data.data
    };
  } catch (error) {
    console.error('OTP Send Error:', error);
    return {
      success: false,
      error: 'Failed to send OTP'
    };
  }
};

export const handleOTPVerify = async (phone: string, code: string): Promise<OTPVerifyResponse> => {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}/otp/verify`, {
      method: 'POST',
      headers: API_CONFIG.COMMON_HEADERS,
      body: JSON.stringify({
        phone,
        code
      })
    });

    const data = await response.json();
    
    return {
      ok: data.ok || data.success || false,
      message: data.message,
      error: data.error,
      data: data.data
    };
  } catch (error) {
    console.error('OTP Verify Error:', error);
    return {
      ok: false,
      error: 'Failed to verify OTP'
    };
  }
};

// For internal use in the React app
export const otpAPI = {
  async send(clientId: string, phone: string): Promise<OTPSendResponse> {
    return handleOTPSend(clientId, phone);
  },

  async verify(phone: string, code: string): Promise<OTPVerifyResponse> {
    return handleOTPVerify(phone, code);
  }
};
