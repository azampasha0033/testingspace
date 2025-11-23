import React, { memo } from 'react';
import { FolderOpen } from 'lucide-react';

interface GroupNodeProps {
  data: {
    label: string;
    color?: string;
  };
  selected?: boolean;
}

export const GroupNode = memo(({ data, selected }: GroupNodeProps) => {
  const color = data.color || 'hsl(var(--muted))';
  
  return (
    <div 
      className={`rounded-xl transition-all min-w-[400px] min-h-[300px] ${
        selected ? 'ring-2 ring-primary ring-offset-2' : ''
      }`}
      style={{ 
        backgroundColor: color,
        border: `2px dashed ${selected ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`
      }}
    >
      <div className="p-3 bg-background/80 rounded-t-xl border-b border-border">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4" />
          <div className="font-semibold text-sm">{data.label}</div>
        </div>
      </div>
    </div>
  );
});
