
import { API_CONFIG } from '@/config/api';

interface OTPSendPayload {
  clientId: string;
  phone: string;
}

interface OTPVerifyPayload {
  phone: string;
  code: string;
}

interface OTPResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: any;
}

class OTPService {
  private async makeRequest<T = any>(
    endpoint: string,
    method: 'GET' | 'POST' = 'POST',
    payload?: any
  ): Promise<{ data: OTPResponse; status: number; error?: string }> {
    try {
      const url = `${API_CONFIG.BASE_URL}${endpoint}`;
      //console.log('Making OTP request to:', url);
      
      const options: RequestInit = {
        method,
        headers: API_CONFIG.COMMON_HEADERS,
      };

      if (payload) {
        options.body = JSON.stringify(payload);
      }

      const response = await fetch(url, options);
      const data = await response.json();
      
      //console.log('OTP Response:', { status: response.status, data });
      
      return {
        data,
        status: response.status,
      };
    } catch (error) {
      console.error('OTP Request error:', error);
      return {
        data: { success: false, error: 'Network error occurred' },
        status: 500,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async sendOTP(payload: OTPSendPayload): Promise<{ data: OTPResponse; status: number; error?: string }> {
    //console.log('Sending OTP with payload:', payload);
    return this.makeRequest('/otp/send', 'POST', payload);
  }

  async verifyOTP(payload: OTPVerifyPayload): Promise<{ data: OTPResponse; status: number; error?: string }> {
    //console.log('Verifying OTP with payload:', payload);
    return this.makeRequest('/otp/verify', 'POST', payload);
  }
}

export const otpService = new OTPService();
export type { OTPSendPayload, OTPVerifyPayload, OTPResponse };
