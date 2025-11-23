
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Search, FileText, Send, Edit3 } from 'lucide-react';
import { useTemplates } from '@/hooks/useTemplates';
import { Template } from '@/services/templatesService';

interface TemplateSelectorProps {
  onTemplateSelect: (template: Template, action: 'use' | 'edit') => void;
  buttonVariant?: 'ghost' | 'outline' | 'default';
  buttonText?: string;
  showIcon?: boolean;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({ 
  onTemplateSelect,
  buttonVariant = 'ghost',
  buttonText,
  showIcon = true,
  size = 'default',
  className = ''
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const { templates, loading } = useTemplates();

  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.tags?.some(tag => tag.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleTemplateAction = (template: Template, action: 'use' | 'edit') => {
    onTemplateSelect(template, action);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant={buttonVariant} 
          size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
          className={className}
          title="Select Template"
        >
          {showIcon && <FileText className="h-4 w-4" />}
          {buttonText && <span className={showIcon ? 'ml-2' : ''}>{buttonText}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="start">
        <Card className="border-0 shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Select Template
            </CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-64">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-sm text-muted-foreground">Loading templates...</p>
                  </div>
                </div>
              ) : filteredTemplates.length === 0 ? (
                <div className="flex items-center justify-center py-8">
                  <p className="text-muted-foreground">
                    {searchQuery ? 'No templates found' : 'No templates available'}
                  </p>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {filteredTemplates.map((template) => (
                    <div
                      key={template._id}
                      className="border rounded-lg p-3 hover:bg-accent/5 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium text-sm">{template.name}</h4>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {template.body}
                          </p>
                        </div>
                      </div>
                      
                      {template.tags && template.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {template.tags.map((tag) => (
                            <Badge key={tag._id} variant="secondary" className="text-xs">
                              {tag.name}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleTemplateAction(template, 'use')}
                          className="flex items-center gap-1 h-7 text-xs"
                        >
                          <Send className="h-3 w-3" />
                          Use
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleTemplateAction(template, 'edit')}
                          className="flex items-center gap-1 h-7 text-xs"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
};
