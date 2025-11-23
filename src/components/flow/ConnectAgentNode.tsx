import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { UserCheck, Settings, User } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ConnectAgentNodeProps {
  data: {
    label: string;
    agentId?: string;
    agentName?: string;
    message?: string;
  };
}

export const ConnectAgentNode = memo(({ data }: ConnectAgentNodeProps) => {
  const getDescription = () => {
    if (data?.agentName) {
      return `Agent: ${data.agentName}`;
    }
    if (data?.agentId) {
      return `Agent ID: ${data.agentId}`;
    }
    return 'No agent selected';
  };

  const label = data?.label || 'Connect Agent';

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-purple-500 bg-purple-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                <UserCheck className="w-4 h-4 text-purple-600" />
                <Badge variant="outline" className="text-xs">
                  Connect Agent
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">{label}</h3>
              <p className="text-xs text-muted-foreground">
                {getDescription()}
              </p>
              {(data?.agentId || data?.agentName) && (
                <div className="mt-2 p-2 bg-purple-100 rounded text-xs">
                  <Settings className="w-3 h-3 inline mr-1" />
                  Configured
                </div>
              )}
              {data?.message && (
                <div className="mt-1 p-2 bg-purple-100 rounded text-xs">
                  <User className="w-3 h-3 inline mr-1" />
                  Custom message
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-3 h-3 bg-purple-500 border-purple-600"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-3 h-3 bg-purple-500 border-purple-600"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{label}</p>
            {data?.agentName && (
              <p className="text-xs text-muted-foreground">Agent: {data.agentName}</p>
            )}
            {data?.agentId && !data?.agentName && (
              <p className="text-xs text-muted-foreground">Agent ID: {data.agentId}</p>
            )}
            {data?.message && (
              <div className="mt-2">
                <p className="text-xs font-medium">Custom Message:</p>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap">{data.message}</p>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

ConnectAgentNode.displayName = 'ConnectAgentNode';