export const getClientIdByRole = (user: any): string => {
  //console.log('🔍 Determining clientId based on user role:', { user, role: user?.role });
  
  // Check if user has agent role specifically
  if (user?.role && user.role === 'agent') {
    //console.log('👤 User is an agent, using clientId:', user.clientId);
    return user.clientId || '';
  }
  
  // Default: use user._id for all other cases (no role or non-agent role)
  const userId = user._id || user.id;
  //console.log('👤 No agent role found, using user _id as clientId:', userId);
  return userId || '';
};

export const getCurrentClientId = (): string => {
  try {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      return getClientIdByRole(user);
    }
    
    // Fallback to stored clientId or user_id
    return localStorage.getItem('currentClientId') || 
           localStorage.getItem('clientId') || 
           localStorage.getItem('user_id') || '';
  } catch (error) {
    console.error('Error getting current clientId:', error);
    return localStorage.getItem('user_id') || '';
  }
};