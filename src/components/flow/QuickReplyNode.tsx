
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { MessageSquare, Settings } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface QuickReplyNodeProps {
  data: {
    label: string;
    message?: string;
    options?: string[];
  };
}

export const QuickReplyNode = memo(({ data }: QuickReplyNodeProps) => {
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
          <Card className="min-w-[220px] border-2 border-green-500 bg-gradient-to-br from-green-50 to-green-100/50 shadow-lg hover:shadow-xl transition-shadow">
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-green-500 rounded-md">
                    <MessageSquare className="w-4 h-4 text-white" />
                  </div>
                  <Badge variant="outline" className="text-xs border-green-300 bg-white">
                    Quick Reply
                  </Badge>
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-1.5 text-green-900">{data.label}</h3>
              <p className="text-xs text-green-700 leading-relaxed">
                {getDescription()}
              </p>
              {data.options && data.options.length > 0 && (
                <div className="mt-2 p-2 bg-green-200/50 border border-green-300 rounded text-xs text-green-800">
                  <span className="font-medium">{data.options.length} quick {data.options.length !== 1 ? 'replies' : 'reply'}</span>
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-4 h-4 bg-green-500 border-2 border-white shadow-md"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-4 h-4 bg-green-500 border-2 border-white shadow-md"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            {data.message && (
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{data.message}</p>
            )}
            {data.options && data.options.length > 0 && (
              <div className="mt-2 space-y-1">
                <p className="text-xs font-medium">Quick Replies:</p>
                {data.options.map((option, idx) => (
                  <p key={idx} className="text-xs text-muted-foreground">• {option}</p>
                ))}
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

QuickReplyNode.displayName = 'QuickReplyNode';
