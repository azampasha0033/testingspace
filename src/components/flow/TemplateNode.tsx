
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { FileText, Settings } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface TemplateNodeProps {
  data: {
    label: string;
    templateId?: string;
    templateName?: string;
  };
}

export const TemplateNode = memo(({ data }: TemplateNodeProps) => {
  const getDescription = () => {
    if (data.templateName) {
      return data.templateName;
    }
    if (data.templateId) {
      return `Template ID: ${data.templateId}`;
    }
    return 'No template selected';
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[220px] border-2 border-orange-500 bg-gradient-to-br from-orange-50 to-orange-100/50 shadow-lg hover:shadow-xl transition-shadow">
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-orange-500 rounded-md">
                    <FileText className="w-4 h-4 text-white" />
                  </div>
                  <Badge variant="outline" className="text-xs border-orange-300 bg-white">
                    Template
                  </Badge>
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-1.5 text-orange-900">{data.label}</h3>
              <p className="text-xs text-orange-700 leading-relaxed">
                {getDescription()}
              </p>
              {(data.templateId || data.templateName) && (
                <div className="mt-2 p-2 bg-orange-200/50 border border-orange-300 rounded text-xs flex items-center gap-1 text-orange-800">
                  <Settings className="w-3 h-3" />
                  <span className="font-medium">Configured</span>
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-4 h-4 bg-orange-500 border-2 border-white shadow-md"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-4 h-4 bg-orange-500 border-2 border-white shadow-md"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            {data.templateName && (
              <p className="text-xs text-muted-foreground">Template: {data.templateName}</p>
            )}
            {data.templateId && !data.templateName && (
              <p className="text-xs text-muted-foreground">Template ID: {data.templateId}</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

TemplateNode.displayName = 'TemplateNode';
