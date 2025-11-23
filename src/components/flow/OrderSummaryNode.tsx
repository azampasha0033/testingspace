import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { FileText, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface OrderSummaryNodeProps {
  data: {
    label?: string;
    message?: string;
    confirmKeywords?: string[];
    editKeywords?: string[];
  };
}

export const OrderSummaryNode = memo(({ data }: OrderSummaryNodeProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-purple-500 bg-purple-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                <FileText className="w-4 h-4 text-purple-600" />
                <Badge variant="outline" className="text-xs border-purple-300 text-purple-700">
                  Order Summary
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">{data.label || 'Order Summary'}</h3>
              {data.message && (
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {data.message}
                </p>
              )}
              <div className="flex flex-col space-y-1 text-xs">
                {data.confirmKeywords && data.confirmKeywords.length > 0 && (
                  <div className="flex items-center space-x-1 text-green-600">
                    <CheckCircle className="w-3 h-3" />
                    <span>Confirm: {data.confirmKeywords.join(', ')}</span>
                  </div>
                )}
                {data.editKeywords && data.editKeywords.length > 0 && (
                  <div className="flex items-center space-x-1 text-orange-600">
                    <span>Edit: {data.editKeywords.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-3 h-3 bg-purple-500 border-purple-600"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-3 h-3 bg-green-500 border-green-600"
              id="confirm"
            />
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-orange-500 border-orange-600"
              id="edit"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label || 'Order Summary'}</p>
            {data.message && (
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{data.message}</p>
            )}
            {data.confirmKeywords && (
              <p className="text-xs text-green-600">
                Confirm keywords: {data.confirmKeywords.join(', ')}
              </p>
            )}
            {data.editKeywords && (
              <p className="text-xs text-orange-600">
                Edit keywords: {data.editKeywords.join(', ')}
              </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

OrderSummaryNode.displayName = 'OrderSummaryNode';
