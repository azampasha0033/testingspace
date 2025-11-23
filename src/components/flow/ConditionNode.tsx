
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Filter, Settings } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ConditionNodeProps {
  data: {
    label: string;
    type: string;
    config?: Record<string, any>;
  };
}

export const ConditionNode = memo(({ data }: ConditionNodeProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[220px] border-2 border-indigo-500 bg-gradient-to-br from-indigo-50 to-indigo-100/50 shadow-lg hover:shadow-xl transition-shadow">
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-indigo-500 rounded-md">
                    <Filter className="w-4 h-4 text-white" />
                  </div>
                  <Badge variant="outline" className="text-xs border-indigo-300 bg-white">
                    Condition
                  </Badge>
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-1.5 text-indigo-900">{data.label}</h3>
              <p className="text-xs text-indigo-700 leading-relaxed">
                <span className="font-medium">Type:</span> {data.type}
              </p>
              {data.config && Object.keys(data.config).length > 0 && (
                <div className="mt-2 p-2 bg-indigo-200/50 border border-indigo-300 rounded text-xs flex items-center gap-1 text-indigo-800">
                  <Settings className="w-3 h-3" />
                  <span className="font-medium">Configured</span>
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-4 h-4 bg-indigo-500 border-2 border-white shadow-md"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-4 h-4 bg-indigo-500 border-2 border-white shadow-md"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            <p className="text-xs text-muted-foreground">Type: {data.type}</p>
            {data.config && Object.keys(data.config).length > 0 && (
              <div className="mt-2">
                <p className="text-xs font-medium">Configuration:</p>
                <pre className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">
                  {JSON.stringify(data.config, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

ConditionNode.displayName = 'ConditionNode';
