import React from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, X } from "lucide-react";

interface ValidateOrderNodeData extends Record<string, unknown> {
  label?: string;
  fallbackMessage?: string;
  fallbackNodeId?: string;
}

interface ValidateOrderNodeProps extends NodeProps {
  data: ValidateOrderNodeData;
}

export const ValidateOrderNode: React.FC<ValidateOrderNodeProps> = React.memo(({ data }) => {
  return (
    <Card className="min-w-[200px] border-2 border-orange-500 bg-orange-50 dark:bg-orange-950">
      <Handle type="target" position={Position.Top} className="w-3 h-3" />
      
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <ShoppingCart className="w-4 h-4 text-orange-600" />
          <span className="font-semibold text-sm">{data.label || "Validate Order"}</span>
        </div>
        
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="flex items-center gap-1">
            <Badge variant="secondary" className="text-xs">✓ Order</Badge>
            <span>→ Continue</span>
          </div>
          <div className="flex items-center gap-1">
            <Badge variant="destructive" className="text-xs">✗ No Order</Badge>
            <span>→ Fallback</span>
          </div>
        </div>
        
        {data.fallbackMessage && (
          <div className="mt-2 text-xs bg-background/50 p-2 rounded border">
            <div className="font-medium text-muted-foreground">Fallback:</div>
            <div className="line-clamp-2">{data.fallbackMessage}</div>
          </div>
        )}
      </div>

      {/* Valid order - continue flow */}
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="valid" 
        className="w-3 h-3 bg-green-500"
      />
      
      {/* No order - fallback */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="invalid" 
        className="w-3 h-3 bg-red-500"
      />
    </Card>
  );
});

ValidateOrderNode.displayName = "ValidateOrderNode";
