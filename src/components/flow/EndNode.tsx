
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { StopCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface EndNodeProps {
  data: {
    label: string;
    reason?: string;
  };
}

export const EndNode = memo(({ data }: EndNodeProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[220px] border-2 border-red-500 bg-gradient-to-br from-red-50 to-red-100/50 shadow-lg hover:shadow-xl transition-shadow">
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-red-500 rounded-md">
                    <StopCircle className="w-4 h-4 text-white" />
                  </div>
                  <Badge variant="outline" className="text-xs border-red-300 bg-white">
                    End
                  </Badge>
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-1.5 text-red-900">{data.label}</h3>
              <p className="text-xs text-red-700 leading-relaxed">
                {data.reason || 'Flow execution will end here'}
              </p>
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-4 h-4 bg-red-500 border-2 border-white shadow-md"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            <p className="text-xs text-muted-foreground">{data.reason || 'Flow execution will end here'}</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

EndNode.displayName = 'EndNode';
