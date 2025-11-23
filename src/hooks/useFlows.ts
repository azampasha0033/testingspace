
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { flowService, Flow, CreateFlowPayload, UpdateFlowPayload, UpdateNodesPayload, UpdateEdgesPayload } from '@/services/flowService';
import { useToast } from '@/hooks/use-toast';

export const useFlows = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all flows
  const {
    data: flows = [],
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['flows'],
    queryFn: flowService.getFlows,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Create flow mutation
  const createFlowMutation = useMutation({
    mutationFn: flowService.createFlow,
    onSuccess: (newFlow) => {
      queryClient.setQueryData(['flows'], (old: Flow[] = []) => [...old, newFlow]);
      queryClient.invalidateQueries({ queryKey: ['flows'] });
      toast({
        title: "Success",
        description: "Flow created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create flow",
        variant: "destructive",
      });
      
    },
  });

  // Update flow mutation
  const updateFlowMutation = useMutation({
    mutationFn: ({ flowId, payload }: { flowId: string; payload: UpdateFlowPayload }) =>
      flowService.updateFlow(flowId, payload),
    onSuccess: (updatedFlow) => {
      queryClient.setQueryData(['flows'], (old: Flow[] = []) =>
        old.map(flow => flow._id === updatedFlow._id ? updatedFlow : flow)
      );
      queryClient.setQueryData(['flow', updatedFlow._id], updatedFlow);
      queryClient.invalidateQueries({ queryKey: ['flows'] });
      toast({
        title: "Success",
        description: "Flow updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update flow",
        variant: "destructive",
      });
      
    },
  });

  // Toggle flow active mutation
  const toggleFlowActiveMutation = useMutation({
    mutationFn: ({ flowId, isActive }: { flowId: string; isActive: boolean }) => {
      return flowService.toggleFlowActive(flowId, isActive);
    },
    onSuccess: (updatedFlow) => {
      queryClient.setQueryData(['flows'], (old: Flow[] = []) =>
        old.map(flow => flow._id === updatedFlow._id ? updatedFlow : flow)
      );
      queryClient.setQueryData(['flow', updatedFlow._id], updatedFlow);
      queryClient.invalidateQueries({ queryKey: ['flows'] });
      
      // Determine the new status from the API response
      const isFlowActive = updatedFlow.status === 'active' || updatedFlow.isActive === true;
      
      toast({
        title: "Success",
        description: `Flow ${isFlowActive ? 'activated' : 'set to draft'} successfully`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to toggle flow status",
        variant: "destructive",
      });
    },
  });

  // Update flow nodes mutation
  const updateNodesMutation = useMutation({
    mutationFn: ({ flowId, payload }: { flowId: string; payload: UpdateNodesPayload }) =>
      flowService.updateFlowNodes(flowId, payload),
    onSuccess: (updatedFlow) => {
      queryClient.setQueryData(['flows'], (old: Flow[] = []) =>
        old.map(flow => flow._id === updatedFlow._id ? updatedFlow : flow)
      );
      queryClient.setQueryData(['flow', updatedFlow._id], updatedFlow);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update flow nodes",
        variant: "destructive",
      });
      
    },
  });

  // Update flow edges mutation
  const updateEdgesMutation = useMutation({
    mutationFn: ({ flowId, payload }: { flowId: string; payload: UpdateEdgesPayload }) =>
      flowService.updateFlowEdges(flowId, payload),
    onSuccess: (updatedFlow) => {
      queryClient.setQueryData(['flows'], (old: Flow[] = []) =>
        old.map(flow => flow._id === updatedFlow._id ? updatedFlow : flow)
      );
      queryClient.setQueryData(['flow', updatedFlow._id], updatedFlow);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update flow edges",
        variant: "destructive",
      });
      
    },
  });

  // Delete flow mutation
  const deleteFlowMutation = useMutation({
    mutationFn: flowService.deleteFlow,
    onSuccess: (_, flowId) => {
      queryClient.setQueryData(['flows'], (old: Flow[] = []) =>
        old.filter(flow => flow._id !== flowId)
      );
      queryClient.invalidateQueries({ queryKey: ['flows'] });
      toast({
        title: "Success",
        description: "Flow deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete flow",
        variant: "destructive",
      });
      
    },
  });

  return {
    flows,
    loading,
    error: error?.message || null,
    refetch,
    createFlow: createFlowMutation.mutate,
    updateFlow: updateFlowMutation.mutate,
    toggleFlowActive: toggleFlowActiveMutation.mutate,
    updateNodes: updateNodesMutation.mutate,
    updateEdges: updateEdgesMutation.mutate,
    deleteFlow: deleteFlowMutation.mutate,
    isCreating: createFlowMutation.isPending,
    isUpdating: updateFlowMutation.isPending,
    isTogglingActive: toggleFlowActiveMutation.isPending,
    isUpdatingNodes: updateNodesMutation.isPending,
    isUpdatingEdges: updateEdgesMutation.isPending,
    isDeleting: deleteFlowMutation.isPending,
  };
};
