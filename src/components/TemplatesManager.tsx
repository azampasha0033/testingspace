
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  MessageSquare,
  Clock,
  Filter,
  Tag as TagIcon,
  X,
  Loader2
} from 'lucide-react';
import { useTemplates } from '@/hooks/useTemplates';
import { useTags } from '@/hooks/useTags';
import { Template, Tag } from '@/services/templatesService';

export const TemplatesManager = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAgent = user?.role === 'agent';
  const permissions = user?.permissions || {};
  
  const {
    templates,
    loading: templatesLoading,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    assignTag,
    removeTag,
    isCreating,
    isUpdating,
    isDeleting
  } = useTemplates();

  const {
    tags,
    loading: tagsLoading,
    createTag,
    updateTag,
    deleteTag: deleteTagMutation,
    isCreating: isCreatingTag,
    isUpdating: isUpdatingTag,
    isDeleting: isDeletingTag
  } = useTags();

  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateTagModalOpen, setIsCreateTagModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  
  const [templateForm, setTemplateForm] = useState({
    name: '',
    body: ''
  });

  const [tagForm, setTagForm] = useState({
    name: ''
  });

  const categories = ['all', ...Array.from(new Set(templates.flatMap(t => t.tags?.map(tag => tag.name) || [])))];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.body.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
                          template.tags?.some(tag => tag.name === selectedCategory);
    
    return matchesSearch && matchesCategory;
  });

  const handleCreateTemplate = () => {
    if (templateForm.name.trim() && templateForm.body.trim()) {
      createTemplate({
        name: templateForm.name.trim(),
        body: templateForm.body.trim()
      });
      setTemplateForm({ name: '', body: '' });
      setIsCreateModalOpen(false);
    }
  };

  const handleEditTemplate = (template: Template) => {
    setEditingTemplate(template);
    setTemplateForm({
      name: template.name,
      body: template.body
    });
  };

  const handleUpdateTemplate = () => {
    if (editingTemplate && templateForm.name.trim() && templateForm.body.trim()) {
      updateTemplate({
        templateId: editingTemplate._id,
        payload: {
          name: templateForm.name.trim(),
          body: templateForm.body.trim()
        }
      });
      setEditingTemplate(null);
      setTemplateForm({ name: '', body: '' });
    }
  };

  const handleDeleteTemplate = (templateId: string) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      deleteTemplate(templateId);
    }
  };

  const handleCreateTag = () => {
    if (tagForm.name.trim()) {
      createTag({ name: tagForm.name.trim() });
      setTagForm({ name: '' });
      setIsCreateTagModalOpen(false);
    }
  };

  const handleEditTag = (tag: Tag) => {
    setEditingTag(tag);
    setTagForm({ name: tag.name });
  };

  const handleUpdateTag = () => {
    if (editingTag && tagForm.name.trim()) {
      updateTag({
        tagId: editingTag._id,
        payload: { name: tagForm.name.trim() }
      });
      setEditingTag(null);
      setTagForm({ name: '' });
    }
  };

  const handleDeleteTag = (tagId: string) => {
    if (window.confirm('Are you sure you want to delete this tag?')) {
      deleteTagMutation(tagId);
    }
  };

  const handleAssignTag = (templateId: string, tagId: string) => {
    assignTag({ templateId, tagId });
  };

  const handleRemoveTag = (templateId: string, tagId: string) => {
    removeTag({ templateId, tagId });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (templatesLoading && templates.length === 0) {
    return (
      <div className="h-full bg-dashboard-bg p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p>Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Templates List */}
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <h1 className="text-3xl font-bold">Templates & Tags</h1>
            <div className="sm:ml-auto flex gap-2">
              {(!isAgent || permissions.addlabels) && (
                <Dialog open={isCreateTagModalOpen} onOpenChange={setIsCreateTagModalOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <TagIcon className="w-4 h-4 mr-2" />
                      New Tag
                    </Button>
                  </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Tag</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Tag Name</label>
                      <Input
                        value={tagForm.name}
                        onChange={(e) => setTagForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter tag name..."
                        disabled={isCreatingTag}
                      />
                    </div>
                    <div className="flex space-x-2 justify-end">
                      <Button variant="outline" onClick={() => setIsCreateTagModalOpen(false)} disabled={isCreatingTag}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateTag} className="gradient-primary" disabled={isCreatingTag || !tagForm.name.trim()}>
                        {isCreatingTag && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Create Tag
                      </Button>
                    </div>
                  </div>
                </DialogContent>
                </Dialog>
              )}

              {(!isAgent || permissions.createtemplates) && (
                <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                  <DialogTrigger asChild>
                    <Button className="gradient-primary">
                      <Plus className="w-4 h-4 mr-2" />
                      New Template
                    </Button>
                  </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Template</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Template Name</label>
                      <Input
                        value={templateForm.name}
                        onChange={(e) => setTemplateForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter template name..."
                        disabled={isCreating}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Message Body</label>
                      <Textarea
                        value={templateForm.body}
                        onChange={(e) => setTemplateForm(prev => ({ ...prev, body: e.target.value }))}
                        placeholder="Enter message body... Use {{variable}} for dynamic content"
                        rows={6}
                        disabled={isCreating}
                      />
                    </div>
                    <div className="flex space-x-2 justify-end">
                      <Button variant="outline" onClick={() => setIsCreateModalOpen(false)} disabled={isCreating}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateTemplate} className="gradient-primary" disabled={isCreating || !templateForm.name.trim() || !templateForm.body.trim()}>
                        {isCreating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Create Template
                      </Button>
                    </div>
                  </div>
                </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {/* Tags Management Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TagIcon className="w-5 h-5" />
                Available Tags
              </CardTitle>
            </CardHeader>
            <CardContent>
              {tagsLoading ? (
                <div className="text-center py-4">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                  <p>Loading tags...</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <div key={tag._id} className="flex items-center gap-1 bg-accent/10 rounded-full px-3 py-1">
                      <span className="text-sm">{tag.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 hover:bg-blue-100"
                        onClick={() => handleEditTag(tag)}
                        disabled={isUpdatingTag || isDeletingTag}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 hover:bg-red-100"
                        onClick={() => handleDeleteTag(tag._id)}
                        disabled={isUpdatingTag || isDeletingTag}
                      >
                        {isDeletingTag ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <X className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  ))}
                  {tags.length === 0 && (
                    <p className="text-muted-foreground">No tags created yet. Create your first tag to organize templates.</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search templates..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category === 'all' ? 'All Categories' : category}
                      </option>
                    ))}
                  </select>
                </div>
                
                <Button variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Desktop Table View */}
          <Card className="hidden lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Tags</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTemplates.map(template => (
                  <TableRow key={template._id} className="cursor-pointer hover:bg-accent/5">
                    <TableCell>
                      <div className="font-medium">{template.name}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {template.body}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {template.tags?.map(tag => (
                          <Badge key={tag._id} variant="outline" className="text-xs">
                            {tag.name}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-4 w-4 p-0 ml-1 hover:bg-red-100"
                              onClick={() => handleRemoveTag(template._id, tag._id)}
                            >
                              <X className="w-2 h-2" />
                            </Button>
                          </Badge>
                        ))}
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              handleAssignTag(template._id, e.target.value);
                              e.target.value = '';
                            }
                          }}
                          className="text-xs border rounded px-1"
                        >
                          <option value="">+ Add Tag</option>
                          {tags.filter(tag => !template.tags?.some(t => t._id === tag._id)).map(tag => (
                            <option key={tag._id} value={tag._id}>{tag.name}</option>
                          ))}
                        </select>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(template.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedTemplate(template)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {(!isAgent || permissions.updatetemplates) && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEditTemplate(template)}
                            disabled={isUpdating}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        )}
                        {(!isAgent || permissions.deletetemplates) && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleDeleteTemplate(template._id)}
                            disabled={isDeleting}
                          >
                            {isDeleting ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-4">
            {filteredTemplates.map(template => (
              <Card key={template._id} className="cursor-pointer hover:bg-accent/5">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-medium">{template.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {template.body}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mb-3">
                    {template.tags?.map(tag => (
                      <Badge key={tag._id} variant="outline" className="text-xs">
                        {tag.name}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0 ml-1"
                          onClick={() => handleRemoveTag(template._id, tag._id)}
                        >
                          <X className="w-2 h-2" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{formatDate(template.createdAt)}</span>
                    <div className="flex space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedTemplate(template)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditTemplate(template)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteTemplate(template._id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredTemplates.length === 0 && !templatesLoading && (
            <div className="flex items-center justify-center h-64 text-center">
              <div>
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No templates found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? 'Try adjusting your search' : 'Create your first template to get started'}
                </p>
                {!searchQuery && (
                  <Button onClick={() => setIsCreateModalOpen(true)} className="gradient-primary">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Template
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Preview Pane */}
        {selectedTemplate && (
          <div className="lg:w-96">
            <Card className="sticky top-4">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="w-5 h-5" />
                    <span>Preview</span>
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedTemplate(null)}
                  >
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium text-lg">{selectedTemplate.name}</h3>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedTemplate.tags?.map(tag => (
                      <Badge key={tag._id} variant="outline">{tag.name}</Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-2">Message Content</h4>
                  <div className="p-4 bg-accent/10 rounded-lg border-l-4 border-primary">
                    <p className="text-sm whitespace-pre-wrap">{selectedTemplate.body}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Created:</span>
                    <p className="font-medium">{formatDate(selectedTemplate.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Last Modified:</span>
                    <p className="font-medium">{formatDate(selectedTemplate.updatedAt)}</p>
                  </div>
                </div>
                
                <div className="flex space-x-2 pt-4">
                  <Button 
                    className="flex-1 gradient-primary"
                    onClick={() => handleEditTemplate(selectedTemplate)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Button variant="outline" className="flex-1">
                    Use Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Edit Template Modal */}
      <Dialog open={!!editingTemplate} onOpenChange={() => setEditingTemplate(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Template Name</label>
              <Input
                value={templateForm.name}
                onChange={(e) => setTemplateForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter template name..."
                disabled={isUpdating}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Message Body</label>
              <Textarea
                value={templateForm.body}
                onChange={(e) => setTemplateForm(prev => ({ ...prev, body: e.target.value }))}
                placeholder="Enter message body... Use {{variable}} for dynamic content"
                rows={6}
                disabled={isUpdating}
              />
            </div>
            <div className="flex space-x-2 justify-end">
              <Button variant="outline" onClick={() => setEditingTemplate(null)} disabled={isUpdating}>
                Cancel
              </Button>
              <Button onClick={handleUpdateTemplate} className="gradient-primary" disabled={isUpdating || !templateForm.name.trim() || !templateForm.body.trim()}>
                {isUpdating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Update Template
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Tag Modal */}
      <Dialog open={!!editingTag} onOpenChange={() => setEditingTag(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Tag</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tag Name</label>
              <Input
                value={tagForm.name}
                onChange={(e) => setTagForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter tag name..."
                disabled={isUpdatingTag}
              />
            </div>
            <div className="flex space-x-2 justify-end">
              <Button variant="outline" onClick={() => setEditingTag(null)} disabled={isUpdatingTag}>
                Cancel
              </Button>
              <Button onClick={handleUpdateTag} className="gradient-primary" disabled={isUpdatingTag || !tagForm.name.trim()}>
                {isUpdatingTag && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Update Tag
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
