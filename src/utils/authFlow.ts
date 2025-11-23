
import { checkUserSubscriptionStatus, checkWhatsAppConnection } from './subscriptionUtils';
import { getClientIdByRole } from './roleUtils';

export const handlePostAuthRouting = async (user: any, navigate: (path: string) => void) => {
  //console.log('🚀 Starting FAST post-auth routing for user:', user);
  
  // Get appropriate clientId based on user role (agent uses clientId, user uses _id)
  const clientId = getClientIdByRole(user);
  
  try {
    // Check subscription status first
    //console.log('⚡ Checking subscription status for clientId:', clientId);
    const subscriptionStatus = await checkUserSubscriptionStatus(clientId);
    
    if (subscriptionStatus.hasSubscription) {
      //console.log('⚡ User has active subscription, redirecting to dashboard');
      navigate('/dashboard');
    } else {
      // No active subscription - go to plans page
      //console.log('⚡ No active subscription found, redirecting to plans. Reason:', subscriptionStatus.reason);
      navigate('/plans');
    }
  } catch (error) {
    console.error('❌ Error in post-auth routing:', error);
    // Default to dashboard if routing fails
    //console.log('⚡ Error occurred, defaulting to dashboard');
    navigate('/dashboard');
  }
};
