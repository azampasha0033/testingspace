import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Package, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface OrderTrackingNodeProps {
  data: {
    label?: string;
    message?: string;
    trackingVariable?: string;
    statusMessage?: string;
  };
}

export const OrderTrackingNode = memo(({ data }: OrderTrackingNodeProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-indigo-500 bg-indigo-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                <Package className="w-4 h-4 text-indigo-600" />
                <Badge variant="outline" className="text-xs border-indigo-300 text-indigo-700">
                  Order Tracking
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">{data.label || 'Track Order'}</h3>
              {data.message && (
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {data.message}
                </p>
              )}
              <div className="flex items-center space-x-2 text-xs text-indigo-600">
                <MapPin className="w-3 h-3" />
                <span className="font-mono">{data.trackingVariable || 'order_id'}</span>
              </div>
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-3 h-3 bg-indigo-500 border-indigo-600"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-3 h-3 bg-indigo-500 border-indigo-600"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label || 'Order Tracking'}</p>
            {data.message && (
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{data.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Tracking: <span className="font-mono">{data.trackingVariable || 'order_id'}</span>
            </p>
            {data.statusMessage && (
              <p className="text-xs text-indigo-600">{data.statusMessage}</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

OrderTrackingNode.displayName = 'OrderTrackingNode';
