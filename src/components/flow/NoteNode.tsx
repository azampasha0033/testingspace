import React, { memo } from 'react';
import { StickyNote } from 'lucide-react';

interface NoteNodeProps {
  data: {
    label: string;
    content?: string;
    color?: string;
  };
  selected?: boolean;
}

export const NoteNode = memo(({ data, selected }: NoteNodeProps) => {
  const color = data.color || '#fef3c7'; // Default yellow
  
  return (
    <div 
      className={`rounded-lg shadow-lg transition-all min-w-[200px] max-w-[300px] ${
        selected ? 'ring-2 ring-primary ring-offset-2' : ''
      }`}
      style={{ 
        backgroundColor: color,
        border: `2px solid ${selected ? 'hsl(var(--primary))' : '#f59e0b'}`
      }}
    >
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <StickyNote className="w-4 h-4 text-amber-700" />
          <div className="font-semibold text-sm text-amber-900">{data.label}</div>
        </div>
        {data.content && (
          <div className="text-xs text-amber-800 whitespace-pre-wrap">
            {data.content}
          </div>
        )}
      </div>
    </div>
  );
});
