
import { useQuery } from '@tanstack/react-query';
import { analyticsService, AnalyticsData } from '@/services/analyticsService';

export const useAnalytics = () => {
  const {
    data: analytics,
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => analyticsService.fetchAnalytics(),
    staleTime: 2 * 60 * 1000, // 2 minutes - refresh more frequently for real-time feel
    refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
  });

  return {
    analytics,
    loading,
    error: error?.message || null,
    refetch,
  };
};
