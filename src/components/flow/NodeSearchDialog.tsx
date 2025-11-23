import React, { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FlowNode } from '@/types/flow';

interface NodeSearchDialogProps {
  nodes: FlowNode[];
  onSelectNode: (nodeId: string) => void;
  onClose: () => void;
}

export const NodeSearchDialog: React.FC<NodeSearchDialogProps> = ({
  nodes,
  onSelectNode,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNodes = useMemo(() => {
    if (!searchQuery.trim()) return nodes;
    
    const query = searchQuery.toLowerCase();
    return nodes.filter(node => {
      const label = node.data?.label?.toLowerCase() || '';
      const type = node.type?.toLowerCase() || '';
      const id = node.id.toLowerCase();
      
      return label.includes(query) || type.includes(query) || id.includes(query);
    });
  }, [nodes, searchQuery]);

  const handleSelectNode = (nodeId: string) => {
    onSelectNode(nodeId);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-start justify-center pt-20">
      <div className="bg-card border border-border rounded-lg shadow-2xl w-full max-w-2xl mx-4">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center gap-3">
          <Search className="w-5 h-5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search nodes by name, type, or ID..."
            className="flex-1 border-none focus-visible:ring-0 text-base"
            autoFocus
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="hover:bg-accent"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Results */}
        <ScrollArea className="h-[400px]">
          <div className="p-2">
            {filteredNodes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No nodes found</p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredNodes.map((node) => (
                  <button
                    key={node.id}
                    onClick={() => handleSelectNode(node.id)}
                    className="w-full p-3 rounded-lg hover:bg-accent text-left transition-colors flex items-center justify-between group"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm">
                        {node.data?.label || node.id}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Type: {node.type} • ID: {node.id}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground group-hover:text-foreground">
                      Select →
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-3 border-t border-border bg-muted/50 rounded-b-lg">
          <div className="text-xs text-muted-foreground text-center">
            <kbd className="px-2 py-1 bg-background rounded">Esc</kbd> to close • 
            Found {filteredNodes.length} of {nodes.length} nodes
          </div>
        </div>
      </div>
    </div>
  );
};
