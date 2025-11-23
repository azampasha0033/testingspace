import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { blogService, CreateBlogPayload, UpdateBlogPayload } from '@/services/blogService';
import { useToast } from '@/hooks/use-toast';

export const useBlogs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: blogs = [], isLoading, error, refetch } = useQuery({
    queryKey: ['blogs'],
    queryFn: blogService.getAllBlogs,
  });

  const createBlogMutation = useMutation({
    mutationFn: (payload: CreateBlogPayload) => blogService.createBlog(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogs'] });
      toast({
        title: 'Success',
        description: 'Blog created successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create blog',
        variant: 'destructive',
      });
    },
  });

  const updateBlogMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBlogPayload }) =>
      blogService.updateBlog(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogs'] });
      toast({
        title: 'Success',
        description: 'Blog updated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update blog',
        variant: 'destructive',
      });
    },
  });

  const deleteBlogMutation = useMutation({
    mutationFn: (id: string) => blogService.deleteBlog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogs'] });
      toast({
        title: 'Success',
        description: 'Blog deleted successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete blog',
        variant: 'destructive',
      });
    },
  });

  return {
    blogs,
    isLoading,
    error,
    refetch,
    createBlog: createBlogMutation.mutate,
    updateBlog: updateBlogMutation.mutate,
    deleteBlog: deleteBlogMutation.mutate,
    isCreating: createBlogMutation.isPending,
    isUpdating: updateBlogMutation.isPending,
    isDeleting: deleteBlogMutation.isPending,
  };
};

export const useBlogBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['blog', slug],
    queryFn: () => blogService.getBlogBySlug(slug),
    enabled: !!slug,
  });
};
