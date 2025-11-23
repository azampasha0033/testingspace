
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Play, Settings, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface TriggerNodeProps {
  data: {
    label: string;
    type: string;
    config?: {
      keywords?: string[];
      exactMatch?: boolean;
    };
  };
}

export const TriggerNode = memo(({ data }: TriggerNodeProps) => {
  const getIcon = () => {
    switch (data.type) {
      case 'message_contains':
        return <MessageCircle className="w-4 h-4 text-green-600" />;
      default:
        return <Play className="w-4 h-4 text-green-600" />;
    }
  };

  const getDescription = () => {
    if (data.type === 'message_contains' && data.config?.keywords) {
      return `Keywords: ${data.config.keywords.join(', ')}`;
    }
    return `Type: ${data.type}`;
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-green-500 bg-green-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                {getIcon()}
                <Badge variant="outline" className="text-xs">
                  Trigger
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">{data.label}</h3>
              <p className="text-xs text-muted-foreground">
                {getDescription()}
              </p>
              {data.config && Object.keys(data.config).length > 0 && (
                <div className="mt-2 p-2 bg-green-100 rounded text-xs">
                  <Settings className="w-3 h-3 inline mr-1" />
                  Configured
                </div>
              )}
            </div>
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-3 h-3 bg-green-500 border-green-600"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            <p className="text-xs text-muted-foreground">Type: {data.type}</p>
            {data.config?.keywords && data.config.keywords.length > 0 && (
              <div className="mt-2">
                <p className="text-xs font-medium">Keywords:</p>
                {data.config.keywords.map((keyword, idx) => (
                  <p key={idx} className="text-xs text-muted-foreground">• {keyword}</p>
                ))}
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

TriggerNode.displayName = 'TriggerNode';
