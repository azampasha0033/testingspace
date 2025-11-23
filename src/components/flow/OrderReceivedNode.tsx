import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { ShoppingCart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface OrderReceivedNodeProps {
  data: {
    label?: string;
    message?: string;
    showPayNowButton?: boolean;
  };
}

export const OrderReceivedNode = memo(({ data }: OrderReceivedNodeProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-green-500 bg-green-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                <ShoppingCart className="w-4 h-4 text-green-600" />
                <Badge variant="outline" className="text-xs border-green-300 text-green-700">
                  Order Received
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">{data.label || 'Order Received'}</h3>
              {data.message && (
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {data.message}
                </p>
              )}
              {data.showPayNowButton && (
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <span>✓ Pay Now button enabled</span>
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-3 h-3 bg-green-500 border-green-600"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-3 h-3 bg-green-500 border-green-600"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label || 'Order Received'}</p>
            {data.message && (
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{data.message}</p>
            )}
            {data.showPayNowButton && (
              <p className="text-xs text-muted-foreground">Pay Now button is enabled</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

OrderReceivedNode.displayName = 'OrderReceivedNode';
