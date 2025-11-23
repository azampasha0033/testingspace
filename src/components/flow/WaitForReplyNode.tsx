
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Clock, Settings, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface WaitForReplyNodeProps {
  data: {
    label: string;
    variableName?: string;
    timeoutSeconds?: number;
  };
}

export const WaitForReplyNode = memo(({ data }: WaitForReplyNodeProps) => {
  const getDescription = () => {
    if (data.variableName) {
      return `Storing in: ${data.variableName}`;
    }
    return 'Waiting for user input';
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-orange-500 bg-orange-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="w-4 h-4 text-orange-600" />
                <Badge variant="outline" className="text-xs">
                  Wait for Reply
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">{data.label}</h3>
              <p className="text-xs text-muted-foreground">
                {getDescription()}
              </p>
              {data.timeoutSeconds && (
                <p className="text-xs text-muted-foreground">
                  Timeout: {data.timeoutSeconds}s
                </p>
              )}
              {data.variableName && (
                <div className="mt-2 p-2 bg-orange-100 rounded text-xs">
                  <Settings className="w-3 h-3 inline mr-1" />
                  Configured
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-3 h-3 bg-orange-500 border-orange-600"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-3 h-3 bg-orange-500 border-orange-600"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            {data.variableName && (
              <p className="text-xs text-muted-foreground">Variable: {data.variableName}</p>
            )}
            {data.timeoutSeconds && (
              <p className="text-xs text-muted-foreground">Timeout: {data.timeoutSeconds} seconds</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

WaitForReplyNode.displayName = 'WaitForReplyNode';
