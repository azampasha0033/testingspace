
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { handleOTPSend, handleOTPVerify } from '@/api/otp';

export const OTPEndpoint = () => {
  const location = useLocation();
  const [response, setResponse] = useState<any>(null);

  useEffect(() => {
    const handleRequest = async () => {
      // Parse URL to determine if this is send or verify endpoint
      const path = location.pathname;
      const searchParams = new URLSearchParams(location.search);
      
      // Get request data from URL params for GET or assume POST data
      const clientId = searchParams.get('clientId') || '';
      const phone = searchParams.get('phone') || '';
      const code = searchParams.get('code') || '';

      if (path.includes('/api/otp/send')) {
        const result = await handleOTPSend(clientId, phone);
        setResponse(result);
      } else if (path.includes('/api/otp/verify')) {
        const result = await handleOTPVerify(phone, code);
        setResponse(result);
      }
    };

    handleRequest();
  }, [location]);

  // Return JSON response
  if (response) {
    return (
      <div style={{ 
        fontFamily: 'monospace', 
        whiteSpace: 'pre-wrap',
        padding: '20px',
        backgroundColor: '#f5f5f5'
      }}>
        {JSON.stringify(response, null, 2)}
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2>OTP API Endpoint</h2>
      <p>Processing request...</p>
      
      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <h3>Usage:</h3>
        <p><strong>Send OTP:</strong></p>
        <code>GET /api/otp/send?clientId=YOUR_CLIENT_ID&phone=PHONE_NUMBER</code>
        
        <p style={{ marginTop: '10px' }}><strong>Verify OTP:</strong></p>
        <code>GET /api/otp/verify?phone=PHONE_NUMBER&code=OTP_CODE</code>
      </div>
    </div>
  );
};
