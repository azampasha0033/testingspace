import { useState, useEffect } from 'react';
import { billingService } from '@/services/billingService';

interface Plan {
  name: string;
  code: string;
  price: number;
  months: number;
  features: string[];
  messageLimit?: number;
  status?: string;
  currency: string;
}

export const usePlans = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await billingService.listPlans();
      
      if (response.status === 200 && response.data.ok) {
        const plansData = response.data.plans || [];
        // Filter only public plans
        const publicPlans = plansData.filter((plan: Plan) => plan.status === 'public' || !plan.status);
        setPlans(publicPlans);
      } else {
        setError(response.data.error || 'Failed to load plans');
      }
    } catch (error) {
      console.error('Error loading plans:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  return {
    plans,
    loading,
    error,
    refetch: loadPlans
  };
};