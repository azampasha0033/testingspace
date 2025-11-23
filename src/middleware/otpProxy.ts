
import { API_CONFIG } from '@/config/api';

// Middleware to handle OTP API proxy requests
export const handleOTPProxy = async (request: Request): Promise<Response> => {
  const url = new URL(request.url);
  const path = url.pathname;

  // Extract the OTP action from the path
  let backendEndpoint = '';
  if (path.includes('/api/otp/send')) {
    backendEndpoint = '/otp/send';
  } else if (path.includes('/api/otp/verify')) {
    backendEndpoint = '/otp/verify';
  } else {
    return new Response(JSON.stringify({ error: 'Invalid endpoint' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    // Forward the request to the actual backend
    const backendResponse = await fetch(`${API_CONFIG.BASE_URL}${backendEndpoint}`, {
      method: request.method,
      headers: {
        ...API_CONFIG.COMMON_HEADERS,
        // Forward any additional headers from the original request
        ...(request.headers.get('authorization') && {
          'authorization': request.headers.get('authorization')!
        })
      },
      body: request.method === 'POST' ? await request.text() : undefined
    });

    const data = await backendResponse.json();

    // Return the response with CORS headers
    return new Response(JSON.stringify(data), {
      status: backendResponse.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }
    });
  } catch (error) {
    console.error('Proxy error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Internal server error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
