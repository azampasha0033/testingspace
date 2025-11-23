import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Zap, MessageSquare, Keyboard, ShoppingCart, UserCog, StickyNote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface NodePaletteSidebarProps {
  onAddNode: (type: string, position?: { x: number; y: number }) => void;
}

interface NodeDefinition {
  type: string;
  label: string;
  description: string;
}

interface NodeCategory {
  name: string;
  icon: React.ReactNode;
  nodes: NodeDefinition[];
}

export const NodePaletteSidebar: React.FC<NodePaletteSidebarProps> = ({ onAddNode }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const categories: NodeCategory[] = [
    {
      name: 'Flow Control',
      icon: <Zap className="w-4 h-4" />,
      nodes: [
        { type: 'trigger', label: 'Trigger Event', description: 'Start the flow when specific conditions are met' },
        { type: 'route_by_keyword', label: 'Route by Keyword', description: 'Route conversation based on user keywords' },
        { type: 'end', label: 'End Flow', description: 'Terminate the flow execution' },
      ],
    },
    {
      name: 'Messages',
      icon: <MessageSquare className="w-4 h-4" />,
      nodes: [
        { type: 'send_message', label: 'Send Message', description: 'Send a text message to the user' },
        { type: 'template', label: 'Template Message', description: 'Send a pre-configured template message' },
        { type: 'quickreply', label: 'Quick Reply', description: 'Send message with quick reply buttons' },
        { type: 'send_attachment_message', label: 'Media Attachment', description: 'Send images, videos, or documents' },
      ],
    },
    {
      name: 'User Input',
      icon: <Keyboard className="w-4 h-4" />,
      nodes: [
        { type: 'wait_for_reply', label: 'Wait for Reply', description: 'Pause and wait for user response' },
        { type: 'validate_input', label: 'Validate Input', description: 'Validate user input against rules' },
      ],
    },
    {
      name: 'Order Management',
      icon: <ShoppingCart className="w-4 h-4" />,
      nodes: [
        { type: 'validate_order', label: 'Validate Order', description: 'Verify order from catalog' },
        { type: 'order_received', label: 'Order Received', description: 'Handle received order details' },
        { type: 'order_summary', label: 'Order Summary', description: 'Display order confirmation summary' },
        { type: 'order_tracking', label: 'Order Tracking', description: 'Show order tracking information' },
      ],
    },
    {
      name: 'Agent & Other',
      icon: <UserCog className="w-4 h-4" />,
      nodes: [
        { type: 'connect_agent', label: 'Connect to Agent', description: 'Transfer chat to a human agent' },
        { type: 'note', label: 'Add Note', description: 'Add documentation or comments' },
      ],
    },
  ];

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className={cn(
        'h-full bg-card border-r border-border transition-all duration-300 flex flex-col shadow-lg',
        isCollapsed ? 'w-12' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="h-16 border-b border-border flex items-center justify-between px-3 bg-muted/30 flex-shrink-0">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            <span className="font-semibold text-sm">Node Palette</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hover:bg-accent h-8 w-8 p-0"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Content */}
      {!isCollapsed ? (
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-3 space-y-4 pb-6">
            {categories.map((category) => (
              <div key={category.name} className="space-y-2">
                <div className="flex items-center gap-2 px-2 py-1.5 bg-muted/50 rounded-md">
                  {category.icon}
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {category.name}
                  </h3>
                </div>
                <div className="space-y-1">
                  {category.nodes.map((node) => (
                    <div
                      key={node.type}
                      draggable
                      onDragStart={(e) => onDragStart(e, node.type)}
                      className="group relative cursor-move"
                    >
                      <div
                        className="flex items-start gap-2 p-2 rounded-md border border-border bg-background hover:bg-accent hover:border-primary transition-all duration-200 active:scale-95"
                        onClick={() => onAddNode(node.type)}
                      >
                        <div className="mt-0.5 p-1 bg-primary/10 rounded">
                          <Plus className="w-3 h-3 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-foreground truncate">
                            {node.label}
                          </div>
                          <div className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">
                            {node.description}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        // Collapsed view - just icons
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-2 space-y-3 pb-6">
            {categories.map((category) => (
              <div key={category.name} className="space-y-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full h-8 p-0 hover:bg-accent"
                  title={category.name}
                >
                  {category.icon}
                </Button>
                <div className="h-px bg-border" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer - Hint */}
      {!isCollapsed && (
        <div className="border-t border-border p-3 bg-muted/30 flex-shrink-0">
          <div className="text-[10px] text-muted-foreground space-y-1">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span>Drag nodes to canvas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span>Click to add at center</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
