
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Paperclip, Settings, Image } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface SendAttachmentNodeProps {
  data: {
    label: string;
    message?: string;
    fileUrl?: string;
    fileName?: string;
    fileType?: string;
  };
}

export const SendAttachmentNode = memo(({ data }: SendAttachmentNodeProps) => {
  const getDescription = () => {
    if (data.fileName) {
      return `File: ${data.fileName}`;
    }
    if (data.message) {
      const message = data.message;
      return message.length > 30 ? `${message.substring(0, 30)}...` : message;
    }
    return 'No file attached';
  };

  const getFileIcon = () => {
    if (data.fileType?.startsWith('image/')) {
      return <Image className="w-4 h-4 text-white" />;
    }
    return <Paperclip className="w-4 h-4 text-white" />;
  };

  const isImageFile = data.fileType?.startsWith('image/');

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card className="min-w-[220px] border-2 border-purple-500 bg-gradient-to-br from-purple-50 to-purple-100/50 shadow-lg hover:shadow-xl transition-shadow">
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-purple-500 rounded-md">
                    {getFileIcon()}
                  </div>
                  <Badge variant="outline" className="text-xs border-purple-300 bg-white">
                    Multimedia
                  </Badge>
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-1.5 text-purple-900">{data.label}</h3>
              <p className="text-xs text-purple-700 leading-relaxed">
                {getDescription()}
              </p>
              {data.fileUrl && isImageFile && (
                <div className="mt-2 border border-purple-300 rounded overflow-hidden">
                  <img 
                    src={data.fileUrl} 
                    alt={data.fileName || 'Attachment preview'} 
                    className="w-full h-24 object-cover"
                  />
                </div>
              )}
              {data.fileUrl && !isImageFile && (
                <div className="mt-2 p-2 bg-purple-200/50 border border-purple-300 rounded text-xs flex items-center gap-1 text-purple-800">
                  <Settings className="w-3 h-3" />
                  <span className="font-medium">File attached</span>
                </div>
              )}
            </div>
            <Handle
              type="target"
              position={Position.Top}
              className="w-4 h-4 bg-purple-500 border-2 border-white shadow-md"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              className="w-4 h-4 bg-purple-500 border-2 border-white shadow-md"
            />
          </Card>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-2">
            <p className="font-semibold text-sm">{data.label}</p>
            {data.message && (
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{data.message}</p>
            )}
            {data.fileName && (
              <p className="text-xs text-muted-foreground">File: {data.fileName}</p>
            )}
            {data.fileUrl && isImageFile && (
              <img 
                src={data.fileUrl} 
                alt={data.fileName || 'Preview'} 
                className="w-full rounded border"
              />
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

SendAttachmentNode.displayName = 'SendAttachmentNode';
