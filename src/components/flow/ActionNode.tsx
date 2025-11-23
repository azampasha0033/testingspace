
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { MessageSquare, Settings, Send, Image } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ActionNodeProps {
  data: {
    label: string;
    type: string;
    config?: {
      message?: string;
      mediaUrl?: string;
      delay?: number;
    };
  };
}

export const ActionNode = memo(({ data }: ActionNodeProps) => {
  const getIcon = () => {
    switch (data.type) {
      case 'send_message':
        return <Send className="w-4 h-4 text-purple-600" />;
      case 'send_media':
        return <Image className="w-4 h-4 text-purple-600" />;
      default:
        return <MessageSquare className="w-4 h-4 text-purple-600" />;
    }
  };

  const getDescription = () => {
    if (data.type === 'send_message' && data.config?.message) {
      const message = data.config.message;
      return message.length > 30 ? `${message.substring(0, 30)}...` : message;
    }
    return `Type: ${data.type}`;
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-purple-500 bg-purple-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                {getIcon()}
                <Badge variant="outline" className="text-xs">
                  Action
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">{data.label}</h3>
              <p className="text-xs text-muted-foreground">
                {getDescription()}
              </p>
              {data.config && Object.keys(data.config).length > 0 && (
                <div className="mt-2 p-2 bg-purple-100 rounded text-xs">
                  <Settings className="w-3 h-3 inline mr-1" />
                  Configured
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-3 h-3 bg-purple-500 border-purple-600"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            <p className="text-xs text-muted-foreground">Type: {data.type}</p>
            {data.config?.message && (
              <div className="mt-2">
                <p className="text-xs font-medium">Message:</p>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap">{data.config.message}</p>
              </div>
            )}
            {data.config?.mediaUrl && (
              <p className="text-xs text-muted-foreground">Media attached</p>
            )}
            {data.config?.delay && (
              <p className="text-xs text-muted-foreground">Delay: {data.config.delay}ms</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

ActionNode.displayName = 'ActionNode';
