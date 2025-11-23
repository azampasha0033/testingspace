import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useBlogs } from '@/hooks/useBlogs';
import { Plus, Edit, Trash2, Eye, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCurrentClientId } from '@/utils/roleUtils';
import { CreateBlogPayload, UpdateBlogPayload, Blog } from '@/services/blogService';
import { TiptapEditor } from './TiptapEditor';

export const BlogManager = () => {
  const { blogs, isLoading, createBlog, updateBlog, deleteBlog, isCreating, isUpdating, isDeleting } = useBlogs();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    thumbnail: '',
    categories: '',
    tags: '',
    status: 'draft' as 'draft' | 'published',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    authorName: 'Muhammad Hamza Saleemi',
    authorUrl: 'https://www.facebook.com/M.MuhammadHamzaSaleemi/',
  });

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      thumbnail: '',
      categories: '',
      tags: '',
      status: 'draft',
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
      authorName: 'Muhammad Hamza Saleemi',
      authorUrl: 'https://www.facebook.com/M.MuhammadHamzaSaleemi/',
    });
    setEditingBlog(null);
  };

  const handleOpenDialog = (blog?: Blog) => {
    if (blog) {
      setEditingBlog(blog);
      setFormData({
        title: blog.title,
        content: blog.content,
        excerpt: blog.excerpt,
        thumbnail: blog.thumbnail,
        categories: blog.categories.join(', '),
        tags: blog.tags.join(', '),
        status: blog.status,
        seoTitle: blog.seoTitle,
        seoDescription: blog.seoDescription || '',
        seoKeywords: blog.seoKeywords?.join(', ') || '',
        authorName: blog.authorName || 'Muhammad Hamza Saleemi',
        authorUrl: blog.authorUrl || 'https://www.facebook.com/M.MuhammadHamzaSaleemi/',
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const authorId = getCurrentClientId();
    
    if (editingBlog) {
      const payload: UpdateBlogPayload = {
        title: formData.title,
        content: formData.content,
        excerpt: formData.excerpt,
        thumbnail: formData.thumbnail,
        categories: formData.categories.split(',').map(c => c.trim()),
        tags: formData.tags.split(',').map(t => t.trim()),
        status: formData.status,
        authorName: formData.authorName,
        authorUrl: formData.authorUrl,
        seo: {
          title: formData.seoTitle,
          description: formData.seoDescription,
          keywords: formData.seoKeywords.split(',').map(k => k.trim()),
        },
      };
      
      updateBlog({ id: editingBlog._id, payload });
    } else {
      const payload: CreateBlogPayload = {
        title: formData.title,
        content: formData.content,
        excerpt: formData.excerpt,
        authorId,
        authorName: formData.authorName,
        authorUrl: formData.authorUrl,
        thumbnail: formData.thumbnail,
        categories: formData.categories.split(',').map(c => c.trim()),
        tags: formData.tags.split(',').map(t => t.trim()),
        status: formData.status,
        seo: {
          title: formData.seoTitle,
          description: formData.seoDescription,
          keywords: formData.seoKeywords.split(',').map(k => k.trim()),
        },
      };
      
      createBlog(payload);
    }
    
    handleCloseDialog();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this blog?')) {
      deleteBlog(id);
    }
  };

  if (isLoading) {
    return <div className="p-6">Loading blogs...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Blog Management</h1>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          New Blog
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {blogs.map((blog) => (
          <Card key={blog._id}>
            <CardHeader>
              {blog.thumbnail && (
                <img 
                  src={blog.thumbnail} 
                  alt={blog.title}
                  className="w-full h-40 object-cover rounded-md mb-4"
                />
              )}
              <CardTitle className="line-clamp-2">{blog.title}</CardTitle>
              <div className="flex gap-2 mt-2">
                <Badge variant={blog.status === 'published' ? 'default' : 'secondary'}>
                  {blog.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                {blog.excerpt}
              </p>
              <div className="flex flex-wrap gap-1 mb-4">
                {blog.categories.slice(0, 3).map((cat, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {cat}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenDialog(blog)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(blog._id)}
                  disabled={isDeleting}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-screen h-screen max-w-none m-0 p-0 flex flex-col">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-2xl">
              {editingBlog ? 'Edit Blog' : 'Create New Blog'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">Excerpt *</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                rows={2}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content *</Label>
              <TiptapEditor
                content={formData.content}
                onChange={(value) => setFormData({ ...formData, content: value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="thumbnail">Thumbnail URL *</Label>
              <Input
                id="thumbnail"
                value={formData.thumbnail}
                onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                placeholder="https://example.com/image.jpg"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="categories">Categories (comma-separated) *</Label>
                <Input
                  id="categories"
                  value={formData.categories}
                  onChange={(e) => setFormData({ ...formData, categories: e.target.value })}
                  placeholder="Health, Wellness"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma-separated) *</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="immunity, tips"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value: 'draft' | 'published') => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-4">Author Information</h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="authorName">Author Name *</Label>
                  <Input
                    id="authorName"
                    value={formData.authorName}
                    onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="authorUrl">Author URL *</Label>
                  <Input
                    id="authorUrl"
                    value={formData.authorUrl}
                    onChange={(e) => setFormData({ ...formData, authorUrl: e.target.value })}
                    placeholder="https://www.facebook.com/profile"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-4">SEO Settings</h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="seoTitle">SEO Title *</Label>
                  <Input
                    id="seoTitle"
                    value={formData.seoTitle}
                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="seoDescription">SEO Description</Label>
                  <Textarea
                    id="seoDescription"
                    value={formData.seoDescription}
                    onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="seoKeywords">SEO Keywords (comma-separated)</Label>
                  <Input
                    id="seoKeywords"
                    value={formData.seoKeywords}
                    onChange={(e) => setFormData({ ...formData, seoKeywords: e.target.value })}
                    placeholder="keyword1, keyword2"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 px-6 py-4 border-t bg-background sticky bottom-0">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={isCreating || isUpdating}>
                {editingBlog ? 'Update' : 'Create'} Blog
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
