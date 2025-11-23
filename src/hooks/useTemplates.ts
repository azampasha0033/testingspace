
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { templatesService, Template, CreateTemplatePayload, UpdateTemplatePayload } from '@/services/templatesService';
import { useToast } from '@/hooks/use-toast';

export const useTemplates = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch templates
  const {
    data: templates = [],
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['templates'],
    queryFn: templatesService.getTemplates,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: templatesService.createTemplate,
    onSuccess: (newTemplate) => {
      queryClient.setQueryData(['templates'], (old: Template[] = []) => [...old, newTemplate]);
      toast({
        title: "Success",
        description: "Template created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create template",
        variant: "destructive",
      });
      console.error('Create template error:', error);
    },
  });

  // Update template mutation
  const updateTemplateMutation = useMutation({
    mutationFn: ({ templateId, payload }: { templateId: string; payload: UpdateTemplatePayload }) =>
      templatesService.updateTemplate(templateId, payload),
    onSuccess: (updatedTemplate) => {
      queryClient.setQueryData(['templates'], (old: Template[] = []) =>
        old.map(template => template._id === updatedTemplate._id ? updatedTemplate : template)
      );
      toast({
        title: "Success",
        description: "Template updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update template",
        variant: "destructive",
      });
      console.error('Update template error:', error);
    },
  });

  // Delete template mutation
  const deleteTemplateMutation = useMutation({
    mutationFn: templatesService.deleteTemplate,
    onSuccess: (_, templateId) => {
      queryClient.setQueryData(['templates'], (old: Template[] = []) =>
        old.filter(template => template._id !== templateId)
      );
      toast({
        title: "Success",
        description: "Template deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete template",
        variant: "destructive",
      });
      console.error('Delete template error:', error);
    },
  });

  // Assign tag to template mutation
  const assignTagMutation = useMutation({
    mutationFn: ({ templateId, tagId }: { templateId: string; tagId: string }) =>
      templatesService.assignTagToTemplate(templateId, tagId),
    onSuccess: (updatedTemplate) => {
      queryClient.setQueryData(['templates'], (old: Template[] = []) =>
        old.map(template => template._id === updatedTemplate._id ? updatedTemplate : template)
      );
      toast({
        title: "Success",
        description: "Tag assigned to template",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to assign tag",
        variant: "destructive",
      });
      console.error('Assign tag error:', error);
    },
  });

  // Remove tag from template mutation
  const removeTagMutation = useMutation({
    mutationFn: ({ templateId, tagId }: { templateId: string; tagId: string }) =>
      templatesService.removeTagFromTemplate(templateId, tagId),
    onSuccess: (updatedTemplate) => {
      queryClient.setQueryData(['templates'], (old: Template[] = []) =>
        old.map(template => template._id === updatedTemplate._id ? updatedTemplate : template)
      );
      toast({
        title: "Success",
        description: "Tag removed from template",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to remove tag",
        variant: "destructive",
      });
      console.error('Remove tag error:', error);
    },
  });

  return {
    templates,
    loading,
    error: error?.message || null,
    refetch,
    createTemplate: createTemplateMutation.mutate,
    updateTemplate: updateTemplateMutation.mutate,
    deleteTemplate: deleteTemplateMutation.mutate,
    assignTag: assignTagMutation.mutate,
    removeTag: removeTagMutation.mutate,
    isCreating: createTemplateMutation.isPending,
    isUpdating: updateTemplateMutation.isPending,
    isDeleting: deleteTemplateMutation.isPending,
    isAssigningTag: assignTagMutation.isPending,
    isRemovingTag: removeTagMutation.isPending,
  };
};
