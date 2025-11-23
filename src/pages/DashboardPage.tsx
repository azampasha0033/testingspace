import { useEffect } from 'react';
import { useNavigate, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Dashboard } from '@/components/Dashboard';
import { EnhancedInboxWithFilters } from '@/components/EnhancedInboxWithFilters';
import { CampaignBuilder } from '@/components/CampaignBuilder';
import { TemplatesManager } from '@/components/TemplatesManager';
import { AutomationBuilder } from '@/components/AutomationBuilder';
import { Analytics } from '@/components/Analytics';
import { ContactsManager } from '@/components/ContactsManager';
import { LabelsManager } from '@/components/LabelsManager';
import { RestrictedNumbersManager } from '@/components/RestrictedNumbersManager';
import { Settings } from '@/components/Settings';
import { AgentsManager } from '@/components/AgentsManager';
import { authService } from '@/services/authService';
import { ApiKeyManager } from '@/components/ApiKeyManager';
import { getClientIdByRole } from '@/utils/roleUtils';
import { SubscriptionPage } from '@/components/SubscriptionPage';
import { MessageScheduler } from '@/components/MessageScheduler';
import { BlogManager } from '@/components/BlogManager';
import { CommentsManager } from '@/components/CommentsManager';
import { PermissionWrapper } from '@/components/PermissionWrapper';
import { OrdersManager } from '@/components/OrdersManager';
import { ProductsManager } from '@/components/ProductsManager';
import ShopifySettings from '@/components/ShopifySettings';
import { ShopifyProducts } from '@/components/ShopifyProducts';
import { AdminCustomerCreation } from '@/components/AdminCustomerCreation';
import { CustomersListManager } from '@/components/CustomersListManager';

const DashboardPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Listen for navigation events from dashboard
  useEffect(() => {
    const handleNavigateToInbox = () => {
      navigate('/dashboard/inbox');
    };

    window.addEventListener('navigateToInbox', handleNavigateToInbox as EventListener);

    return () => {
      window.removeEventListener('navigateToInbox', handleNavigateToInbox as EventListener);
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await authService.logout();
      // Navigation is handled by authService.logout() with hard redirect
    } catch (error) {
      console.error('Error during logout:', error);
      window.location.href = '/login';
    }
  };

  // Determine current view from location
  const getCurrentView = () => {
    const path = location.pathname.replace('/dashboard', '').replace('/', '') || 'dashboard';
    return path;
  };

  // Get clientId for OrdersManager
  const getClientId = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return getClientIdByRole(user);
  };

  return (
    <Layout 
      currentView={getCurrentView()} 
      onLogout={handleLogout}
    >
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="inbox" element={<EnhancedInboxWithFilters />} />
        <Route path="campaigns" element={
          <PermissionWrapper 
            requiredPermissions={['owner']} 
            fallback={<div className="p-6 text-center"><p className="text-muted-foreground">You don't have permission to manage campaigns. Only owners can access this feature.</p></div>}
          >
            <MessageScheduler />
          </PermissionWrapper>
        } />
        <Route path="templates" element={<TemplatesManager />} />
            <Route path="automation" element={<AutomationBuilder />} />
            <Route path="contacts" element={<ContactsManager />} />
            <Route path="products" element={<ProductsManager clientId={getClientId()} />} />
            <Route path="orders" element={<OrdersManager clientId={getClientId()} />} />
            <Route path="labels" element={<LabelsManager />} />
            <Route path="restrict-flow" element={<RestrictedNumbersManager />} />
        <Route path="agents" element={<AgentsManager />} />
        <Route path="subscription" element={<SubscriptionPage />} />
        <Route path="settings" element={<Settings />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="apikeys" element={<ApiKeyManager />} />
        <Route path="shopify-integration" element={<ShopifySettings />} />
        <Route path="shopify-products" element={<ShopifyProducts />} />
        <Route path="blogs" element={
          <PermissionWrapper 
            requiredPermissions={['owner']} 
            fallback={<div className="p-6 text-center"><p className="text-muted-foreground">You don't have permission to manage blogs. Only owners can access this feature.</p></div>}
          >
            <BlogManager />
          </PermissionWrapper>
        } />
        <Route path="comments" element={
          <PermissionWrapper 
            requiredPermissions={['owner']} 
            fallback={<div className="p-6 text-center"><p className="text-muted-foreground">You don't have permission to manage comments. Only owners can access this feature.</p></div>}
          >
            <CommentsManager />
          </PermissionWrapper>
        } />
        <Route path="create-customer" element={
          <PermissionWrapper 
            requiredPermissions={['owner']} 
            fallback={<div className="p-6 text-center"><p className="text-muted-foreground">You don't have permission to create customers. Only owners can access this feature.</p></div>}
          >
            <AdminCustomerCreation />
          </PermissionWrapper>
        } />
        <Route path="customers-list" element={
          <PermissionWrapper 
            requiredPermissions={['owner']} 
            fallback={<div className="p-6 text-center"><p className="text-muted-foreground">You don't have permission to view customers. Only owners can access this feature.</p></div>}
          >
            <CustomersListManager />
          </PermissionWrapper>
        } />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
};

export default DashboardPage;
