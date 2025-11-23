import React from 'react';

interface PermissionWrapperProps {
  children: React.ReactNode;
  requiredPermissions: string[];
  fallback?: React.ReactNode;
  mode?: 'any' | 'all'; // 'any' = user needs at least one permission, 'all' = user needs all permissions
}

export const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
  children,
  requiredPermissions,
  fallback = <div className="text-center text-muted-foreground p-4">No permission to access this feature</div>,
  mode = 'any'
}) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAgent = user?.role === 'agent';
  const isOwner = !user?.role || user?.role === 'owner'; // Owner if no role or explicitly 'owner'
  const permissions = user?.permissions || {};

  // Check for 'owner' permission - only owners have this
  if (requiredPermissions.includes('owner')) {
    if (isOwner) {
      return <>{children}</>;
    }
    return <>{fallback}</>;
  }

  // Owners have all permissions
  if (isOwner) {
    return <>{children}</>;
  }

  // Check permissions for agents
  const hasPermission = mode === 'any'
    ? requiredPermissions.some(permission => permissions[permission])
    : requiredPermissions.every(permission => permissions[permission]);

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};