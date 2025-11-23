
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Send, Settings, MessageSquare } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface SendMessageNodeProps {
  data: {
    label: string;
    message?: string;
  };
}

export const SendMessageNode = memo(({ data }: SendMessageNodeProps) => {
  const getDescription = () => {
    if (data.message) {
      const message = data.message;
      return message.length > 30 ? `${message.substring(0, 30)}...` : message;
    }
    return 'No message set';
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[220px] border-2 border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100/50 shadow-lg hover:shadow-xl transition-shadow">
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-blue-500 rounded-md">
                    <Send className="w-4 h-4 text-white" />
                  </div>
                  <Badge variant="outline" className="text-xs border-blue-300 bg-white">
                    Send Message
                  </Badge>
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-1.5 text-blue-900">{data.label}</h3>
              <p className="text-xs text-blue-700 leading-relaxed">
                {getDescription()}
              </p>
              {data.message && (
                <div className="mt-2 p-2 bg-blue-200/50 border border-blue-300 rounded text-xs flex items-center gap-1 text-blue-800">
                  <Settings className="w-3 h-3" />
                  <span className="font-medium">Configured</span>
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-4 h-4 bg-blue-500 border-2 border-white shadow-md"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-4 h-4 bg-blue-500 border-2 border-white shadow-md"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            {data.message && (
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{data.message}</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

SendMessageNode.displayName = 'SendMessageNode';
