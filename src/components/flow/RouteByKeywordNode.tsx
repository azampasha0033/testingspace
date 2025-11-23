
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { GitBranch, Settings, MessageSquare } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface RouteByKeywordNodeProps {
  data: {
    label: string;
    routes?: { keywords: string[]; next: string }[];
    fallbackNext?: string;
  };
}

export const RouteByKeywordNode = memo(({ data }: RouteByKeywordNodeProps) => {
  const getDescription = () => {
    if (data.routes && data.routes.length > 0) {
      const totalKeywords = data.routes.reduce((sum, route) => sum + route.keywords.length, 0);
      return `${data.routes.length} routes, ${totalKeywords} keywords`;
    }
    return 'No routes configured';
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-purple-500 bg-purple-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                <GitBranch className="w-4 h-4 text-purple-600" />
                <Badge variant="outline" className="text-xs">
                  Route by Keyword
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">{data.label}</h3>
              <p className="text-xs text-muted-foreground">
                {getDescription()}
              </p>
              {data.routes && data.routes.length > 0 && (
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
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-3 h-3 bg-purple-500 border-purple-600"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label}</p>
            {data.routes && data.routes.length > 0 && (
              <div className="mt-2 space-y-2">
                <p className="text-xs font-medium">Routes:</p>
                {data.routes.map((route, idx) => (
                  <div key={idx} className="text-xs text-muted-foreground">
                    <p className="font-medium">Route {idx + 1}:</p>
                    <p>Keywords: {route.keywords.join(', ')}</p>
                  </div>
                ))}
              </div>
            )}
            {data.fallbackNext && (
              <p className="text-xs text-muted-foreground mt-2">Fallback configured</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

RouteByKeywordNode.displayName = 'RouteByKeywordNode';
