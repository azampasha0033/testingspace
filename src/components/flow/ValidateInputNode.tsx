import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ValidateInputNodeProps {
  data: {
    label?: string;
    variableName?: string;
    validationType?: string;
    errorMessage?: string;
    validationConfig?: {
      minLength?: number;
      maxLength?: number;
      pattern?: string;
      allowedChars?: string;
    };
  };
}

export const ValidateInputNode = memo(({ data }: ValidateInputNodeProps) => {
  const getValidationIcon = () => {
    switch (data.validationType) {
      case 'email':
        return '📧';
      case 'phone':
        return '📱';
      case 'name':
        return '👤';
      case 'address':
        return '📍';
      case 'order':
        return '🛒';
      default:
        return '✓';
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[200px] border-2 border-blue-500 bg-blue-50">
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                <Badge variant="outline" className="text-xs border-blue-300 text-blue-700">
                  Validate Input
                </Badge>
              </div>
              <h3 className="font-medium text-sm mb-1">
                {data.label || `Validate ${data.validationType || 'Input'}`}
              </h3>
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <span>{getValidationIcon()}</span>
                <span className="font-mono">{data.variableName || 'variable'}</span>
              </div>
              {data.errorMessage && (
                <div className="flex items-center space-x-1 mt-2 text-xs text-orange-600">
                  <AlertCircle className="w-3 h-3" />
                  <span className="line-clamp-1">{data.errorMessage}</span>
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-3 h-3 bg-blue-500 border-blue-600"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-3 h-3 bg-blue-500 border-blue-600"
              id="valid"
            />
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-orange-500 border-orange-600"
              id="invalid"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{data.label || 'Validate Input'}</p>
            <p className="text-xs text-muted-foreground">
              Variable: <span className="font-mono">{data.variableName || 'N/A'}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Type: {data.validationType || 'custom'}
            </p>
            {data.validationConfig && (
              <div className="text-xs text-muted-foreground">
                {data.validationConfig.minLength && (
                  <p>Min Length: {data.validationConfig.minLength}</p>
                )}
                {data.validationConfig.maxLength && (
                  <p>Max Length: {data.validationConfig.maxLength}</p>
                )}
                {data.validationConfig.pattern && (
                  <p>Pattern: {data.validationConfig.pattern}</p>
                )}
                {data.validationConfig.allowedChars && (
                  <p>Allowed: {data.validationConfig.allowedChars}</p>
                )}
              </div>
            )}
            {data.errorMessage && (
              <p className="text-xs text-orange-600">Error: {data.errorMessage}</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

ValidateInputNode.displayName = 'ValidateInputNode';
