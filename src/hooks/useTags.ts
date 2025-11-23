
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { templatesService, Tag, CreateTagPayload, UpdateTagPayload } from '@/services/templatesService';
import { useToast } from '@/hooks/use-toast';

export const useTags = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch tags
  const {
    data: tags = [],
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['tags'],
    queryFn: templatesService.getTags,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Create tag mutation
  const createTagMutation = useMutation({
    mutationFn: templatesService.createTag,
    onSuccess: (newTag) => {
      queryClient.setQueryData(['tags'], (old: Tag[] = []) => [...old, newTag]);
      toast({
        title: "Success",
        description: "Tag created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create tag",
        variant: "destructive",
      });
      console.error('Create tag error:', error);
    },
  });

  // Update tag mutation
  const updateTagMutation = useMutation({
    mutationFn: ({ tagId, payload }: { tagId: string; payload: UpdateTagPayload }) =>
      templatesService.updateTag(tagId, payload),
    onSuccess: (updatedTag) => {
      queryClient.setQueryData(['tags'], (old: Tag[] = []) =>
        old.map(tag => tag._id === updatedTag._id ? updatedTag : tag)
      );
      toast({
        title: "Success",
        description: "Tag updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update tag",
        variant: "destructive",
      });
      console.error('Update tag error:', error);
    },
  });

  // Delete tag mutation
  const deleteTagMutation = useMutation({
    mutationFn: templatesService.deleteTag,
    onSuccess: (_, tagId) => {
      queryClient.setQueryData(['tags'], (old: Tag[] = []) =>
        old.filter(tag => tag._id !== tagId)
      );
      toast({
        title: "Success",
        description: "Tag deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete tag",
        variant: "destructive",
      });
      console.error('Delete tag error:', error);
    },
  });

  return {
    tags,
    loading,
    error: error?.message || null,
    refetch,
    createTag: createTagMutation.mutate,
    updateTag: updateTagMutation.mutate,
    deleteTag: deleteTagMutation.mutate,
    isCreating: createTagMutation.isPending,
    isUpdating: updateTagMutation.isPending,
    isDeleting: deleteTagMutation.isPending,
  };
};
