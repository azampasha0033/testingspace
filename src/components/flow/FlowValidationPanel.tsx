import React from 'react';
import { AlertTriangle, CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { FlowNode } from '@/types/flow';

interface ValidationIssue {
  id: string;
  type: 'error' | 'warning' | 'info';
  nodeId?: string;
  message: string;
}

interface FlowValidationPanelProps {
  nodes: FlowNode[];
  edges: any[];
  onSelectNode: (nodeId: string) => void;
  onClose: () => void;
}

export const FlowValidationPanel: React.FC<FlowValidationPanelProps> = ({
  nodes,
  edges,
  onSelectNode,
  onClose,
}) => {
  const validateFlow = (): ValidationIssue[] => {
    const issues: ValidationIssue[] = [];

    // Check for trigger nodes
    const triggerNodes = nodes.filter(n => n.type === 'trigger');
    if (triggerNodes.length === 0) {
      issues.push({
        id: 'no-trigger',
        type: 'error',
        message: 'Flow must have at least one trigger node',
      });
    } else if (triggerNodes.length > 1) {
      issues.push({
        id: 'multiple-triggers',
        type: 'warning',
        message: 'Flow has multiple trigger nodes',
      });
    }

    // Check for disconnected nodes
    const connectedNodeIds = new Set<string>();
    edges.forEach(edge => {
      connectedNodeIds.add(edge.source);
      connectedNodeIds.add(edge.target);
    });

    nodes.forEach(node => {
      if (!connectedNodeIds.has(node.id) && node.type !== 'trigger') {
        issues.push({
          id: `disconnected-${node.id}`,
          type: 'warning',
          nodeId: node.id,
          message: `Node "${node.data?.label || node.id}" is not connected`,
        });
      }
    });

    // Check for nodes without labels
    nodes.forEach(node => {
      if (!node.data?.label || node.data.label.trim() === '') {
        issues.push({
          id: `no-label-${node.id}`,
          type: 'info',
          nodeId: node.id,
          message: `Node ${node.id} has no label`,
        });
      }
    });

    // Check for nodes without outgoing connections (except end nodes)
    nodes.forEach(node => {
      if (node.type !== 'end') {
        const hasOutgoing = edges.some(edge => edge.source === node.id);
        if (!hasOutgoing) {
          issues.push({
            id: `no-outgoing-${node.id}`,
            type: 'warning',
            nodeId: node.id,
            message: `Node "${node.data?.label || node.id}" has no outgoing connections`,
          });
        }
      }
    });

    // Check for circular dependencies (simple check)
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    const hasCycle = (nodeId: string): boolean => {
      visited.add(nodeId);
      recursionStack.add(nodeId);

      const outgoingEdges = edges.filter(e => e.source === nodeId);
      for (const edge of outgoingEdges) {
        if (!visited.has(edge.target)) {
          if (hasCycle(edge.target)) return true;
        } else if (recursionStack.has(edge.target)) {
          return true;
        }
      }

      recursionStack.delete(nodeId);
      return false;
    };

    for (const node of nodes) {
      if (!visited.has(node.id)) {
        if (hasCycle(node.id)) {
          issues.push({
            id: 'circular-dependency',
            type: 'error',
            message: 'Flow contains circular dependencies',
          });
          break;
        }
      }
    }

    return issues;
  };

  const issues = validateFlow();
  const errors = issues.filter(i => i.type === 'error');
  const warnings = issues.filter(i => i.type === 'warning');
  const infos = issues.filter(i => i.type === 'info');

  const getIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'info':
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="absolute top-0 right-0 w-96 h-full bg-card border-l border-border shadow-2xl z-40 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          {issues.length === 0 ? (
            <>
              <CheckCircle className="w-5 h-5 text-green-500" />
              <h3 className="font-semibold">Flow Validation</h3>
            </>
          ) : (
            <>
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              <h3 className="font-semibold">Validation Issues</h3>
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="hover:bg-accent"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Summary */}
      <div className="p-4 border-b border-border bg-muted/50">
        <div className="flex gap-2">
          {errors.length > 0 && (
            <Badge variant="destructive" className="gap-1">
              <XCircle className="w-3 h-3" />
              {errors.length} Error{errors.length > 1 ? 's' : ''}
            </Badge>
          )}
          {warnings.length > 0 && (
            <Badge className="gap-1 bg-yellow-500 hover:bg-yellow-600">
              <AlertTriangle className="w-3 h-3" />
              {warnings.length} Warning{warnings.length > 1 ? 's' : ''}
            </Badge>
          )}
          {infos.length > 0 && (
            <Badge variant="secondary" className="gap-1">
              <AlertCircle className="w-3 h-3" />
              {infos.length} Info
            </Badge>
          )}
          {issues.length === 0 && (
            <Badge className="gap-1 bg-green-500 hover:bg-green-600">
              <CheckCircle className="w-3 h-3" />
              No Issues
            </Badge>
          )}
        </div>
      </div>

      {/* Issues List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {issues.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="w-16 h-16 mx-auto mb-3 text-green-500 opacity-50" />
              <p className="font-medium">Flow is valid!</p>
              <p className="text-sm mt-1">No issues found</p>
            </div>
          ) : (
            issues.map((issue) => (
              <div
                key={issue.id}
                className={`p-3 rounded-lg border ${
                  issue.type === 'error'
                    ? 'bg-destructive/10 border-destructive/30'
                    : issue.type === 'warning'
                    ? 'bg-yellow-500/10 border-yellow-500/30'
                    : 'bg-blue-500/10 border-blue-500/30'
                }`}
              >
                <div className="flex items-start gap-2">
                  {getIcon(issue.type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{issue.message}</p>
                    {issue.nodeId && (
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => onSelectNode(issue.nodeId!)}
                        className="h-auto p-0 text-xs mt-1"
                      >
                        Go to node →
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
