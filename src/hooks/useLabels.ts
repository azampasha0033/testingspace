
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { labelsService, Label, CreateLabelPayload } from '@/services/labelsService';
import { useToast } from '@/hooks/use-toast';

export const useLabels = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch labels
  const {
    data: labels = [],
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['labels'],
    queryFn: labelsService.getLabels,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Create label mutation
  const createLabelMutation = useMutation({
    mutationFn: labelsService.createLabel,
    onSuccess: (newLabel) => {
      queryClient.setQueryData(['labels'], (old: Label[] = []) => [...old, newLabel]);
      toast({
        title: "Success",
        description: "Label created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create label",
        variant: "destructive",
      });
      console.error('Create label error:', error);
    },
  });

  // Delete label mutation
  const deleteLabelMutation = useMutation({
    mutationFn: labelsService.deleteLabel,
    onSuccess: (_, labelId) => {
      queryClient.setQueryData(['labels'], (old: Label[] = []) =>
        old.filter(label => label.id !== labelId)
      );
      toast({
        title: "Success",
        description: "Label deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete label",
        variant: "destructive",
      });
      console.error('Delete label error:', error);
    },
  });

  // Assign label to chat mutation
  const assignLabelMutation = useMutation({
    mutationFn: ({ chatId, labelId }: { chatId: string; labelId: string }) =>
      labelsService.assignLabelToChat(chatId, labelId),
    onSuccess: (_, variables) => {
      // Optimistically update the chats cache
      queryClient.setQueryData(['chats'], (oldChats: any) => {
        if (!oldChats?.chats) return oldChats;
        
        const labelToAdd = labels.find(l => l.id === variables.labelId);
        if (!labelToAdd) return oldChats;
        
        return {
          ...oldChats,
          chats: oldChats.chats.map((chat: any) => {
            if (chat.id === variables.chatId) {
              const existingLabels = chat.labels || [];
              const labelExists = existingLabels.some((l: any) => l.id === variables.labelId);
              
              if (!labelExists) {
                return {
                  ...chat,
                  labels: [...existingLabels, labelToAdd]
                };
              }
            }
            return chat;
          })
        };
      });
      
      // Immediately refetch to sync with server
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      queryClient.refetchQueries({ queryKey: ['chats'] });
      
      toast({
        title: "Success",
        description: "Label assigned to chat",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to assign label",
        variant: "destructive",
      });
      console.error('Assign label error:', error);
    },
  });

  // Remove label from chat mutation
  const removeLabelMutation = useMutation({
    mutationFn: ({ chatId, labelId }: { chatId: string; labelId: string }) =>
      labelsService.removeLabelFromChat(chatId, labelId),
    onSuccess: (_, variables) => {
      // Optimistically update the chats cache
      queryClient.setQueryData(['chats'], (oldChats: any) => {
        if (!oldChats?.chats) return oldChats;
        
        return {
          ...oldChats,
          chats: oldChats.chats.map((chat: any) => {
            if (chat.id === variables.chatId) {
              const existingLabels = chat.labels || [];
              return {
                ...chat,
                labels: existingLabels.filter((l: any) => l.id !== variables.labelId)
              };
            }
            return chat;
          })
        };
      });
      
      // Immediately refetch to sync with server
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      queryClient.refetchQueries({ queryKey: ['chats'] });
      
      toast({
        title: "Success",
        description: "Label removed from chat",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to remove label",
        variant: "destructive",
      });
      console.error('Remove label error:', error);
    },
  });

  return {
    labels,
    loading,
    error: error?.message || null,
    refetch,
    createLabel: createLabelMutation.mutate,
    deleteLabel: deleteLabelMutation.mutate,
    assignLabel: assignLabelMutation.mutate,
    removeLabel: removeLabelMutation.mutate,
    isCreating: createLabelMutation.isPending,
    isDeleting: deleteLabelMutation.isPending,
    isAssigning: assignLabelMutation.isPending,
    isRemoving: removeLabelMutation.isPending,
  };
};
