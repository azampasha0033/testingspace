import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ArrowLeft, Plus, Play, Save, TestTube, RotateCcw, Pause, Sparkles, Download, Upload, Undo2, Redo2, History, Copy, Maximize2, ZoomIn, ZoomOut, Map as MapIcon, Search, ShieldCheck, StickyNote, FolderPlus } from 'lucide-react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  NodeTypes,
  useReactFlow,
  ReactFlowProvider,
  SelectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { TriggerNode } from '@/components/flow/TriggerNode';
import { ConditionNode } from '@/components/flow/ConditionNode';
import { ActionNode } from '@/components/flow/ActionNode';
import { TemplateNode } from '@/components/flow/TemplateNode';
import { SendMessageNode } from '@/components/flow/SendMessageNode';
import { QuickReplyNode } from '@/components/flow/QuickReplyNode';
import { SendAttachmentNode } from '@/components/flow/SendAttachmentNode';
import { WaitForReplyNode } from '@/components/flow/WaitForReplyNode';
import { RouteByKeywordNode } from '@/components/flow/RouteByKeywordNode';
import { OrderReceivedNode } from '@/components/flow/OrderReceivedNode';
import { ConnectAgentNode } from '@/components/flow/ConnectAgentNode';
import { EndNode } from '@/components/flow/EndNode';
import { NoteNode } from '@/components/flow/NoteNode';
import { GroupNode } from '@/components/flow/GroupNode';
import { ValidateInputNode } from '@/components/flow/ValidateInputNode';
import { OrderSummaryNode } from '@/components/flow/OrderSummaryNode';
import { OrderTrackingNode } from '@/components/flow/OrderTrackingNode';
import { NodeConfigPanel } from '@/components/flow/NodeConfigPanel';
import { EnhancedFlowSimulator } from '@/components/flow/EnhancedFlowSimulator';
import { NodeSearchDialog } from '@/components/flow/NodeSearchDialog';
import { FlowValidationPanel } from '@/components/flow/FlowValidationPanel';
import { NodePaletteSidebar } from '@/components/flow/NodePaletteSidebar';
import { FlowNode, NodeConfigData } from '@/types/flow';

const nodeTypes: NodeTypes = {
  trigger: TriggerNode,
  condition: ConditionNode,
  action: ActionNode,
  template: TemplateNode,
  send_message: SendMessageNode,
  quickreply: QuickReplyNode,
  send_attachment_message: SendAttachmentNode,
  wait_for_reply: WaitForReplyNode,
  route_by_keyword: RouteByKeywordNode,
  order_received: OrderReceivedNode,
  connect_agent: ConnectAgentNode,
  validate_input: ValidateInputNode,
  order_summary: OrderSummaryNode,
  order_tracking: OrderTrackingNode,
  end: EndNode,
  note: NoteNode,
  group: GroupNode,
};

interface FlowCanvasProps {
  initialNodes: FlowNode[];
  initialEdges: any[];
  flowName: string;
  status?: 'active' | 'draft';
  isActive?: boolean; // Kept for backward compatibility
  templates: any[];
  onBack: () => void;
  onSave: (nodes: FlowNode[], edges: any[], name: string) => void;
  onToggleActive: () => void;
}

const FlowCanvasInner: React.FC<FlowCanvasProps> = ({
  initialNodes,
  initialEdges,
  flowName: initialFlowName,
  status,
  isActive,
  templates,
  onBack,
  onSave,
  onToggleActive
}) => {
  const flowIsActive = status === 'active' || isActive;
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [flowName, setFlowName] = useState(initialFlowName);
  const [selectedNode, setSelectedNode] = useState<FlowNode | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [showSimulator, setShowSimulator] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [showNodeSearch, setShowNodeSearch] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const { toast } = useToast();
  const reactFlowInstance = useReactFlow();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  
  // Version history state
  const [history, setHistory] = useState<Array<{ nodes: FlowNode[]; edges: any[]; timestamp: Date; name: string }>>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isUndoRedoAction, setIsUndoRedoAction] = useState(false);
  
  // Edge colors for visual distinction
  const edgeColors = [
    'hsl(var(--primary))',
    'hsl(142 76% 36%)',      // Green
    'hsl(24 95% 53%)',       // Orange  
    'hsl(262 83% 58%)',      // Purple
    'hsl(199 89% 48%)',      // Blue
    'hsl(339 90% 51%)',      // Pink
    'hsl(45 93% 47%)',       // Yellow
    'hsl(173 58% 39%)',      // Teal
  ];

  // Update nodes and edges when props change
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
    setFlowName(initialFlowName);
    // Initialize history
    if (initialNodes.length > 0) {
      setHistory([{ nodes: initialNodes, edges: initialEdges, timestamp: new Date(), name: 'Initial' }]);
      setHistoryIndex(0);
    }
  }, [initialNodes, initialEdges, initialFlowName, setNodes, setEdges]);

  // Explicit save to history function
  const saveToHistory = useCallback((actionName: string, newNodes?: FlowNode[], newEdges?: any[]) => {
    if (isUndoRedoAction) return;
    
    const nodesToSave = newNodes || nodes;
    const edgesToSave = newEdges || edges;
    
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({
        nodes: JSON.parse(JSON.stringify(nodesToSave)),
        edges: JSON.parse(JSON.stringify(edgesToSave)),
        timestamp: new Date(),
        name: actionName
      });
      // Keep only last 50 versions
      if (newHistory.length > 50) {
        newHistory.shift();
        return newHistory;
      }
      return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [nodes, edges, historyIndex, isUndoRedoAction]);

  // Track zoom level changes
  useEffect(() => {
    const handleMove = () => {
      const zoom = reactFlowInstance.getZoom();
      setZoomLevel(Math.round(zoom * 100));
    };
    
    reactFlowInstance.getViewport();
    handleMove();
    
    return () => {};
  }, [reactFlowInstance]);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => {
        // Assign color based on edge index
        const colorIndex = eds.length % edgeColors.length;
        const edgeColor = edgeColors[colorIndex];
        
        const newEdge = {
          ...params,
          id: `e${params.source}-${params.target}`,
          type: 'smoothstep',
          animated: true,
          style: { 
            stroke: edgeColor, 
            strokeWidth: 3,
          },
          markerEnd: {
            type: 'arrowclosed' as const,
            color: edgeColor,
            width: 20,
            height: 20,
          },
        };
        const newEdges = addEdge(newEdge, eds);
        
        // Save to history after connecting
        setTimeout(() => saveToHistory('Connect Nodes', nodes, newEdges), 0);
        
        return newEdges;
      });
    },
    [setEdges, edgeColors, nodes, saveToHistory],
  );

  const onEdgesDelete = useCallback((deletedEdges: any[]) => {
    saveToHistory('Delete Connection');
    toast({
      title: "Connection deleted",
      description: "The connection has been removed successfully",
    });
  }, [toast, saveToHistory]);

  const addNode = useCallback((type: 'trigger' | 'send_message' | 'template' | 'quickreply' | 'send_attachment_message' | 'wait_for_reply' | 'route_by_keyword' | 'order_received' | 'connect_agent' | 'validate_input' | 'validate_order' | 'order_summary' | 'order_tracking' | 'end' | 'note' | 'group', dropPosition?: { x: number; y: number }) => {
    const nodeId = `${type}-${Date.now()}`;
    const nodeLabels = {
      trigger: 'New Trigger',
      send_message: 'Send Message',
      template: 'Send Template',
      quickreply: 'Quick Reply',
      send_attachment_message: 'Multimedia Message',
      wait_for_reply: 'Wait for Reply', 
      route_by_keyword: 'Route by Keyword',
      order_received: 'Order Received',
      connect_agent: 'Connect Agent',
      validate_input: 'Validate Input',
      validate_order: 'Validate Order',
      order_summary: 'Order Summary',
      order_tracking: 'Order Tracking',
      end: 'End Flow',
      note: 'New Note',
      group: 'Node Group'
    };

    const nodeConfigs = {
      trigger: { 
        type: 'message_contains', 
        config: { keywords: [] },
        label: nodeLabels[type]
      },
      send_message: { 
        message: '',
        label: nodeLabels[type]
      },
      template: {
        templateId: '',
        templateName: '',
        label: nodeLabels[type]
      },
      quickreply: {
        message: '',
        options: [],
        label: nodeLabels[type]
      },
      send_attachment_message: {
        message: '',
        fileUrl: '',
        fileName: '',
        fileType: '',
        label: nodeLabels[type]
      },
      wait_for_reply: { 
        variableName: '',
        timeoutSeconds: 60,
        label: nodeLabels[type]
      },
      route_by_keyword: { 
        routes: [],
        fallbackNext: '',
        label: nodeLabels[type]
      },
      order_received: {
        message: 'Thank you for your order! We will process it shortly.',
        showPayNowButton: false,
        label: nodeLabels[type]
      },
      connect_agent: {
        agentId: '',
        agentName: '',
        message: '',
        label: nodeLabels[type]
      },
      validate_input: {
        variableName: '',
        validationType: 'name',
        errorMessage: '❌ Invalid input. Please try again.',
        label: nodeLabels[type]
      },
      validate_order: {
        variableName: 'validate_order',
        validationType: 'order',
        errorMessage: '❌ Please Send a valid Order from Catalog',
        retryNodeId: '',
        label: nodeLabels[type]
      },
      order_summary: {
        message: '📋 Here is your order summary:',
        confirmKeywords: ['confirm', 'yes'],
        editKeywords: ['edit', 'change'],
        label: nodeLabels[type]
      },
      order_tracking: {
        message: '📦 Track your order:',
        trackingVariable: 'order_id',
        statusMessage: 'Your order status: ',
        label: nodeLabels[type]
      },
      end: { 
        reason: '',
        label: nodeLabels[type]
      },
      note: {
        label: 'Note',
        content: 'Add your notes here...',
        color: '#fef3c7'
      },
      group: {
        label: 'Group',
        color: 'hsl(var(--muted))'
      }
    };

    // Use drop position if provided, otherwise center of viewport
    let nodePosition;
    if (dropPosition) {
      nodePosition = dropPosition;
    } else {
      const { x, y, zoom } = reactFlowInstance.getViewport();
      const centerX = (-x + window.innerWidth / 2) / zoom;
      const centerY = (-y + window.innerHeight / 2) / zoom;
      nodePosition = { 
        x: centerX - 100 + Math.random() * 50, 
        y: centerY - 50 + Math.random() * 50 
      };
    }

    // Handle special case for validate_order - use validate_input type
    const actualType = type === 'validate_order' ? 'validate_input' : type;

    const newNode: FlowNode = {
      id: nodeId,
      type: actualType,
      position: nodePosition,
      data: nodeConfigs[type],
    };

    setNodes((nds) => {
      const newNodes = nds.concat(newNode);
      setTimeout(() => saveToHistory(`Add ${nodeLabels[type]}`, newNodes, edges), 0);
      return newNodes;
    });
    
    toast({
      title: "Node added",
      description: `${nodeLabels[type]} node has been added to the canvas`,
    });
  }, [setNodes, reactFlowInstance, toast, saveToHistory, edges]);

  const onNodeClick = useCallback((event: React.MouseEvent, node: any) => {
    setSelectedNode(node as FlowNode);
  }, []);

  const updateNodeData = useCallback((nodeId: string, newData: NodeConfigData) => {
    setNodes((nds) => {
      const newNodes = nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...newData } }
          : node
      );
      setTimeout(() => saveToHistory('Update Node', newNodes, edges), 0);
      return newNodes;
    });
  }, [setNodes, saveToHistory, edges]);

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    // Clear selection if the deleted node was selected
    setSelectedNode((current) => current?.id === nodeId ? null : current);
  }, [setNodes, setEdges]);

  const onNodesDelete = useCallback((deletedNodes: FlowNode[]) => {
    if (deletedNodes.length > 0) {
      saveToHistory(`Delete ${deletedNodes.length} Node(s)`);
      toast({
        title: "Node Deleted",
        description: `${deletedNodes.length} node(s) removed from your flow`,
      });
    }
  }, [toast, saveToHistory]);
  
  const duplicateNode = useCallback((nodeId: string) => {
    const nodeToDuplicate = nodes.find(n => n.id === nodeId);
    if (!nodeToDuplicate) return;
    
    const newNodeId = `${nodeToDuplicate.type}-${Date.now()}`;
    const newNode: FlowNode = {
      ...nodeToDuplicate,
      id: newNodeId,
      position: {
        x: nodeToDuplicate.position.x + 50,
        y: nodeToDuplicate.position.y + 50,
      },
      data: {
        ...nodeToDuplicate.data,
        label: `${nodeToDuplicate.data.label} (Copy)`,
      },
    };
    
    setNodes((nds) => [...nds, newNode]);
    
    toast({
      title: "Node Duplicated",
      description: "Node has been duplicated successfully",
    });
  }, [nodes, setNodes, toast]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      setIsUndoRedoAction(true);
      setNodes(prevState.nodes);
      setEdges(prevState.edges);
      setHistoryIndex(historyIndex - 1);
      toast({
        title: "Undo",
        description: `Reverted: ${history[historyIndex].name}`,
      });
    }
  }, [history, historyIndex, setNodes, setEdges, toast]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setIsUndoRedoAction(true);
      setNodes(nextState.nodes);
      setEdges(nextState.edges);
      setHistoryIndex(historyIndex + 1);
      toast({
        title: "Redo",
        description: "Restored to next state",
      });
    }
  }, [history, historyIndex, setNodes, setEdges, toast]);

  const restoreVersion = useCallback((index: number) => {
    const version = history[index];
    setIsUndoRedoAction(true);
    setNodes(version.nodes);
    setEdges(version.edges);
    setHistoryIndex(index);
    setShowVersionHistory(false);
    toast({
      title: "Version Restored",
      description: `Restored to ${version.name}`,
    });
  }, [history, setNodes, setEdges, toast]);

  const handleSave = useCallback(() => {
    onSave(nodes, edges, flowName);
    toast({
      title: "Flow Saved",
      description: `${flowName} has been saved successfully!`,
    });
  }, [nodes, edges, flowName, onSave, toast]);

  const handleExportFlow = useCallback(() => {
    try {
      const flowData = {
        name: flowName,
        nodes,
        edges,
        status,
        exportedAt: new Date().toISOString(),
      };
      
      const dataStr = JSON.stringify(flowData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${flowName.replace(/\s+/g, '_')}_flow.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Flow Exported",
        description: `${flowName} has been exported successfully!`,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: "Could not export flow. Please try again.",
        variant: "destructive",
      });
    }
  }, [nodes, edges, flowName, status, toast]);

  const handleImportFlow = useCallback(() => {
    try {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = (e: any) => {
        const file = e.target?.files?.[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const flowData = JSON.parse(event.target?.result as string);
            
            if (!flowData.nodes || !flowData.edges) {
              throw new Error('Invalid flow file format');
            }
            
            // Update flow with imported data
            setNodes(flowData.nodes);
            setEdges(flowData.edges);
            setFlowName(flowData.name || 'Imported Flow');
            
            // Fit view after import
            setTimeout(() => {
              reactFlowInstance.fitView({ padding: 0.2, duration: 800 });
            }, 100);
            
            toast({
              title: "Flow Imported",
              description: "Flow imported successfully! Click Save to persist changes.",
            });
          } catch (error) {
            console.error('Import parse error:', error);
            toast({
              title: "Import Failed",
              description: "Invalid flow file format. Please check the file.",
              variant: "destructive",
            });
          }
        };
        reader.readAsText(file);
      };
      input.click();
    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: "Import Failed",
        description: "Could not import flow. Please try again.",
        variant: "destructive",
      });
    }
  }, [setNodes, setEdges, reactFlowInstance, toast]);

  const autoLayout = useCallback(() => {
    try {
      // Build adjacency map with cycle detection
      const adjacencyMap = new Map<string, string[]>();
      const inDegree = new Map<string, number>();
      const visited = new Set<string>();
      
      nodes.forEach(node => {
        adjacencyMap.set(node.id, []);
        inDegree.set(node.id, 0);
      });
      
      edges.forEach(edge => {
        if (edge.source && edge.target) {
          const targets = adjacencyMap.get(edge.source) || [];
          targets.push(edge.target);
          adjacencyMap.set(edge.source, targets);
          inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
        }
      });
      
      // Find root nodes (nodes with no incoming edges)
      const rootNodes = nodes.filter(node => (inDegree.get(node.id) || 0) === 0);
      
      if (rootNodes.length === 0 && nodes.length > 0) {
        // Handle cycles: pick first node as root
        rootNodes.push(nodes[0]);
      }
      
      // BFS to assign levels with safeguards
      const levels = new Map<string, number>();
      const queue: { id: string; level: number }[] = rootNodes.map(node => ({ id: node.id, level: 0 }));
      const MAX_ITERATIONS = nodes.length * nodes.length; // Prevent infinite loops
      let iterations = 0;
      
      while (queue.length > 0 && iterations < MAX_ITERATIONS) {
        iterations++;
        const current = queue.shift();
        if (!current) break;
        
        const { id, level } = current;
        
        // Skip if already processed at a higher or equal level
        if (visited.has(id)) continue;
        visited.add(id);
        levels.set(id, level);
        
        const children = adjacencyMap.get(id) || [];
        children.forEach(childId => {
          if (!visited.has(childId)) {
            queue.push({ id: childId, level: level + 1 });
          }
        });
      }
      
      // Assign level 0 to any unvisited nodes
      nodes.forEach(node => {
        if (!levels.has(node.id)) {
          levels.set(node.id, 0);
        }
      });
      
      // Group nodes by level
      const nodesByLevel = new Map<number, string[]>();
      levels.forEach((level, nodeId) => {
        const nodesAtLevel = nodesByLevel.get(level) || [];
        nodesAtLevel.push(nodeId);
        nodesByLevel.set(level, nodesAtLevel);
      });
      
      // Position nodes
      const HORIZONTAL_SPACING = 300;
      const VERTICAL_SPACING = 150;
      
      const updatedNodes = nodes.map(node => {
        const level = levels.get(node.id) ?? 0;
        const nodesAtLevel = nodesByLevel.get(level) || [];
        const indexInLevel = nodesAtLevel.indexOf(node.id);
        const levelSize = nodesAtLevel.length;
        
        return {
          ...node,
          position: {
            x: level * HORIZONTAL_SPACING,
            y: indexInLevel * VERTICAL_SPACING - ((levelSize - 1) * VERTICAL_SPACING) / 2,
          },
        };
      });
      
      setNodes(updatedNodes);
      
      // Update edges with better styling and distinct colors after layout
      const updatedEdges = edges.map((edge, index) => {
        const colorIndex = index % edgeColors.length;
        const edgeColor = edgeColors[colorIndex];
        return {
          ...edge,
          type: 'smoothstep',
          animated: true,
          style: { 
            stroke: edgeColor, 
            strokeWidth: 3,
          },
          markerEnd: {
            type: 'arrowclosed' as const,
            color: edgeColor,
            width: 20,
            height: 20,
          },
        };
      });
      setEdges(updatedEdges);
      
      // Save to history
      setTimeout(() => saveToHistory('Auto Layout', updatedNodes, updatedEdges), 0);
      
      // Fit view after layout
      setTimeout(() => {
        reactFlowInstance.fitView({ padding: 0.2, duration: 800 });
      }, 50);
      
      toast({
        title: "Layout Applied",
        description: "Flow has been organized automatically",
      });
    } catch (error) {
      console.error('Auto layout error:', error);
      toast({
        title: "Layout Failed",
        description: "Could not organize flow. Please try again.",
        variant: "destructive",
      });
    }
  }, [nodes, edges, setNodes, setEdges, reactFlowInstance, toast, saveToHistory, edgeColors]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + S: Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      // Ctrl/Cmd + Z: Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z: Redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
      // Ctrl/Cmd + D: Duplicate selected node(s)
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        if (selectedNodes.length > 0) {
          selectedNodes.forEach(nodeId => duplicateNode(nodeId));
        } else if (selectedNode) {
          duplicateNode(selectedNode.id);
        }
      }
      // Ctrl/Cmd + F: Search nodes
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setShowNodeSearch(true);
      }
      // Delete: Delete selected nodes
      if (e.key === 'Delete' && selectedNodes.length > 0) {
        e.preventDefault();
        setNodes(nds => nds.filter(n => !selectedNodes.includes(n.id)));
        setSelectedNodes([]);
        saveToHistory(`Delete ${selectedNodes.length} Node(s)`);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSave, handleUndo, handleRedo, selectedNode, selectedNodes, duplicateNode, setNodes, saveToHistory]);
  
  // Handle selection changes
  const onSelectionChange = useCallback((params: any) => {
    const selectedNodeIds = params.nodes.map((n: FlowNode) => n.id);
    setSelectedNodes(selectedNodeIds);
    if (selectedNodeIds.length === 1) {
      const node = nodes.find(n => n.id === selectedNodeIds[0]);
      setSelectedNode(node || null);
    } else {
      setSelectedNode(null);
    }
  }, [nodes]);
  
  // Multi-select handlers
  const handleDeleteSelected = useCallback(() => {
    if (selectedNodes.length > 0) {
      setNodes(nds => nds.filter(n => !selectedNodes.includes(n.id)));
      setSelectedNodes([]);
      saveToHistory(`Delete ${selectedNodes.length} Node(s)`);
      toast({
        title: "Nodes Deleted",
        description: `${selectedNodes.length} node(s) removed from your flow`,
      });
    }
  }, [selectedNodes, setNodes, saveToHistory, toast]);
  
  const handleDuplicateSelected = useCallback(() => {
    if (selectedNodes.length > 0) {
      selectedNodes.forEach(nodeId => duplicateNode(nodeId));
    }
  }, [selectedNodes, duplicateNode]);
  
  // Search handler
  const handleSelectNodeFromSearch = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setSelectedNode(node);
      reactFlowInstance.setCenter(node.position.x + 100, node.position.y + 50, {
        duration: 800,
        zoom: 1.2,
      });
      toast({
        title: "Node Selected",
        description: `Navigated to "${node.data?.label || nodeId}"`,
      });
    }
  }, [nodes, reactFlowInstance, toast]);
  
  // Group selected nodes
  const handleGroupNodes = useCallback(() => {
    if (selectedNodes.length < 2) {
      toast({
        title: "Cannot Create Group",
        description: "Please select at least 2 nodes to group",
        variant: "destructive",
      });
      return;
    }
    
    // Calculate bounding box for selected nodes
    const selectedNodeObjects = nodes.filter(n => selectedNodes.includes(n.id));
    const minX = Math.min(...selectedNodeObjects.map(n => n.position.x));
    const minY = Math.min(...selectedNodeObjects.map(n => n.position.y));
    const maxX = Math.max(...selectedNodeObjects.map(n => n.position.x + 200));
    const maxY = Math.max(...selectedNodeObjects.map(n => n.position.y + 100));
    
    const groupId = `group-${Date.now()}`;
    const groupNode: FlowNode = {
      id: groupId,
      type: 'group',
      position: { x: minX - 20, y: minY - 60 },
      data: {
        label: `Group (${selectedNodes.length} nodes)`,
        color: 'hsl(var(--muted))'
      },
      style: {
        width: maxX - minX + 40,
        height: maxY - minY + 80,
        zIndex: -1,
      },
    };
    
    setNodes((nds) => {
      const newNodes = [...nds, groupNode];
      setTimeout(() => saveToHistory('Create Group', newNodes, edges), 0);
      return newNodes;
    });
    
    toast({
      title: "Group Created",
      description: `${selectedNodes.length} nodes grouped together`,
    });
  }, [selectedNodes, nodes, setNodes, edges, saveToHistory, toast]);
  
  // Enhanced navigation controls
  const handleZoomIn = useCallback(() => {
    reactFlowInstance.zoomIn({ duration: 300 });
  }, [reactFlowInstance]);
  
  const handleZoomOut = useCallback(() => {
    reactFlowInstance.zoomOut({ duration: 300 });
  }, [reactFlowInstance]);
  
  const handleFitView = useCallback(() => {
    reactFlowInstance.fitView({ padding: 0.2, duration: 800 });
  }, [reactFlowInstance]);
  
  const handleToggleMinimap = useCallback(() => {
    setShowMiniMap(prev => !prev);
  }, []);

  // Handle drag over for drop
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop
  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();

    const type = event.dataTransfer.getData('application/reactflow');
    if (!type) return;

    const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
    if (!reactFlowBounds) return;

    const position = reactFlowInstance.screenToFlowPosition({
      x: event.clientX - reactFlowBounds.left,
      y: event.clientY - reactFlowBounds.top,
    });

    addNode(type as any, position);
  }, [reactFlowInstance, addNode]);

  return (
    <div className="fixed inset-0 bg-background flex flex-col z-50">
      {/* Top Header */}
      <div className="h-16 bg-card border-b border-border flex items-center px-6 shadow-sm">
        <div className="flex items-center space-x-4 flex-1">
          <Button variant="ghost" onClick={onBack} size="sm" className="hover:bg-accent">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Flows
          </Button>
          
          <div className="h-6 w-px bg-border" />
          
          <Input
            value={flowName}
            onChange={(e) => setFlowName(e.target.value)}
            className="text-lg font-semibold bg-transparent border-none focus-visible:ring-0 p-0 h-auto max-w-md hover:bg-accent/50 rounded px-2"
            placeholder="Enter flow name..."
          />
          
          <Badge 
            variant={flowIsActive ? "default" : "secondary"}
            className={flowIsActive ? "bg-green-500 hover:bg-green-600" : ""}
          >
            {flowIsActive ? 'Active' : 'Draft'}
          </Badge>
        </div>

        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            onClick={handleUndo}
            size="sm"
            disabled={historyIndex <= 0}
            className="hover:bg-accent"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </Button>
          <Button 
            variant="outline" 
            onClick={handleRedo}
            size="sm"
            disabled={historyIndex >= history.length - 1}
            className="hover:bg-accent"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-4 h-4" />
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setShowVersionHistory(!showVersionHistory)}
            size="sm"
            className="hover:bg-accent"
            title="Version History"
          >
            <History className="w-4 h-4" />
          </Button>
          
          <div className="h-6 w-px bg-border mx-1" />
          
          <Button 
            variant="outline" 
            onClick={handleImportFlow}
            size="sm"
            className="hover:bg-accent"
          >
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button 
            variant="outline" 
            onClick={handleExportFlow}
            size="sm"
            className="hover:bg-accent"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button 
            variant="outline" 
            onClick={autoLayout}
            size="sm"
            className="hover:bg-accent"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Auto Layout
          </Button>
          
          <div className="h-6 w-px bg-border mx-1" />
          
          <Button 
            variant="outline" 
            onClick={() => setShowNodeSearch(true)}
            size="sm"
            className="hover:bg-accent"
            title="Search Nodes (Ctrl+F)"
          >
            <Search className="w-4 h-4 mr-2" />
            Search
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setShowValidation(!showValidation)}
            size="sm"
            className={showValidation ? "bg-accent" : "hover:bg-accent"}
            title="Validate Flow"
          >
            <ShieldCheck className="w-4 h-4 mr-2" />
            Validate
          </Button>
          
          <div className="h-6 w-px bg-border mx-1" />
          
          <Button 
            variant="outline" 
            onClick={() => setShowSimulator(!showSimulator)}
            size="sm"
            className="hover:bg-accent"
          >
            <TestTube className="w-4 h-4 mr-2" />
            Test Flow
          </Button>
          <Button 
            variant="outline" 
            onClick={onToggleActive}
            size="sm"
            className={flowIsActive ? "hover:bg-red-50 hover:text-red-600 hover:border-red-300" : "hover:bg-green-50 hover:text-green-600 hover:border-green-300"}
          >
            {flowIsActive ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
            {flowIsActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Button onClick={handleSave} size="sm" className="bg-primary hover:bg-primary/90">
            <Save className="w-4 h-4 mr-2" />
            Save Flow
          </Button>
        </div>
      </div>

      {/* Selection & Navigation Toolbar */}
      {(selectedNode || selectedNodes.length > 1) && (
        <div className="h-14 bg-card border-b border-border flex items-center px-6 shadow-sm">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-sm font-medium text-muted-foreground">Selection:</span>
            {selectedNode && (
              <Button 
                variant="outline" 
                onClick={() => duplicateNode(selectedNode.id)}
                size="sm"
                className="hover:bg-accent hover:border-primary"
                title="Duplicate Node (Ctrl+D)"
              >
                <Copy className="w-4 h-4 mr-2" />
                Duplicate
              </Button>
            )}
            {selectedNodes.length > 1 && (
              <>
                <Button 
                  variant="outline" 
                  onClick={handleDuplicateSelected}
                  size="sm"
                  className="hover:bg-accent hover:border-primary"
                  title="Duplicate Selected Nodes"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate ({selectedNodes.length})
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteSelected}
                  size="sm"
                  title="Delete Selected Nodes"
                >
                  Delete ({selectedNodes.length})
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleGroupNodes}
                  size="sm"
                  className="hover:bg-accent hover:border-primary"
                  title="Group Selected Nodes"
                >
                  <FolderPlus className="w-4 h-4 mr-2" />
                  Group
                </Button>
              </>
            )}
          </div>
          
          {/* Navigation Controls */}
          <div className="flex items-center gap-2 border-l border-border pl-4 ml-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleMinimap}
              className={showMiniMap ? "bg-accent" : ""}
              title="Toggle Minimap"
            >
              <MapIcon className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleZoomOut}
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <div className="text-xs text-muted-foreground bg-muted px-2.5 py-1.5 rounded min-w-[50px] text-center font-medium">
              {zoomLevel}%
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleZoomIn}
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleFitView}
              title="Fit View"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Main Canvas Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Node Palette Sidebar */}
        <NodePaletteSidebar onAddNode={addNode} />
        
        {/* Flow Canvas */}
        <div 
          className="flex-1 relative" 
          ref={reactFlowWrapper}
          onDrop={onDrop}
          onDragOver={onDragOver}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodesDelete={onNodesDelete}
            onEdgesDelete={onEdgesDelete}
            onSelectionChange={onSelectionChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            maxZoom={1.5}
            minZoom={0.2}
            selectionMode={SelectionMode.Partial}
            multiSelectionKeyCode="Control"
            selectionKeyCode="Shift"
            deleteKeyCode="Delete"
            onMove={() => {
              const zoom = reactFlowInstance.getZoom();
              setZoomLevel(Math.round(zoom * 100));
            }}
            defaultEdgeOptions={{
              type: 'smoothstep',
              animated: true,
            }}
            style={{ backgroundColor: 'hsl(var(--muted))' }}
            className="bg-gradient-to-br from-muted to-muted/50"
          >
            {showMiniMap && (
              <MiniMap 
                className="bg-background border border-border rounded-lg shadow-lg"
                nodeStrokeWidth={3}
                maskColor="hsl(var(--background) / 0.8)"
              />
            )}
            <Controls 
              className="bg-background border border-border rounded-lg shadow-lg"
              showInteractive={false}
            />
            <Background 
              gap={16}
              size={1}
              color="hsl(var(--border))"
            />
          </ReactFlow>
        </div>

        {/* Side Panels */}
        {selectedNode && nodes.find(n => n.id === selectedNode.id) && (
          <NodeConfigPanel
            node={selectedNode}
            templates={templates}
            nodes={nodes}
            onUpdateNode={updateNodeData}
            onDeleteNode={deleteNode}
            onDuplicateNode={duplicateNode}
            onClose={() => setSelectedNode(null)}
          />
        )}

        {showSimulator && (
          <EnhancedFlowSimulator
            nodes={nodes}
            edges={edges}
            onClose={() => setShowSimulator(false)}
          />
        )}
        
        {showNodeSearch && (
          <NodeSearchDialog
            nodes={nodes}
            onSelectNode={handleSelectNodeFromSearch}
            onClose={() => setShowNodeSearch(false)}
          />
        )}
        
        {showValidation && (
          <FlowValidationPanel
            nodes={nodes}
            edges={edges}
            onSelectNode={handleSelectNodeFromSearch}
            onClose={() => setShowValidation(false)}
          />
        )}

        {showVersionHistory && (
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-card border-l border-border shadow-xl overflow-y-auto z-50">
            <div className="sticky top-0 bg-card border-b border-border p-4 flex justify-between items-center">
              <h3 className="font-semibold flex items-center">
                <History className="w-4 h-4 mr-2" />
                Version History
              </h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowVersionHistory(false)}
              >
                ✕
              </Button>
            </div>
            <div className="p-4 space-y-2">
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground">No history available</p>
              ) : (
                history.map((version, index) => (
                  <div
                    key={index}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      index === historyIndex 
                        ? 'border-primary bg-primary/5' 
                        : 'hover:bg-accent/5'
                    }`}
                    onClick={() => restoreVersion(index)}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium text-sm">{version.name}</span>
                      {index === historyIndex && (
                        <Badge variant="default" className="text-xs">Current</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {version.timestamp.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {version.nodes.length} nodes, {version.edges.length} connections
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Wrapper component with ReactFlowProvider
export const FlowCanvas: React.FC<FlowCanvasProps> = (props) => {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner {...props} />
    </ReactFlowProvider>
  );
};
