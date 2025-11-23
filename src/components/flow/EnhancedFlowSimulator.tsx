import React, { useState, useCallback } from 'react';
import { X, Play, RotateCcw, MessageSquare, User, Bot } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FlowNode } from '@/types/flow';
import { FlowEdgeDefinition } from '@/types/flowNodes';

interface SimulationMessage {
  id: string;
  type: 'user' | 'bot' | 'system';
  content: string;
  timestamp: number;
  nodeId?: string;
}

interface SimulationState {
  currentNodeId: string | null;
  variables: Record<string, any>;
  messages: SimulationMessage[];
  isWaitingForReply: boolean;
  waitingVariableName?: string;
}

interface EnhancedFlowSimulatorProps {
  nodes: FlowNode[];
  edges: FlowEdgeDefinition[];
  onClose: () => void;
}

export const EnhancedFlowSimulator: React.FC<EnhancedFlowSimulatorProps> = ({
  nodes,
  edges,
  onClose,
}) => {
  const [userInput, setUserInput] = useState('');
  const [simulationState, setSimulationState] = useState<SimulationState>({
    currentNodeId: null,
    variables: {},
    messages: [],
    isWaitingForReply: false,
  });

  const addMessage = useCallback((type: 'user' | 'bot' | 'system', content: string, nodeId?: string) => {
    const message: SimulationMessage = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: Date.now(),
      nodeId,
    };

    setSimulationState(prev => ({
      ...prev,
      messages: [...prev.messages, message],
    }));
  }, []);

  const findNodeById = useCallback((nodeId: string): FlowNode | undefined => {
    return nodes.find(node => node.id === nodeId);
  }, [nodes]);

  const getConnectedNode = useCallback((fromNodeId: string): string | null => {
    const edge = edges.find(e => e.source === fromNodeId);
    return edge ? edge.target : null;
  }, [edges]);

  const evaluateTrigger = useCallback((node: FlowNode, message: string): boolean => {
    if (node.type !== 'trigger') return false;
    
    const data = node.data;
    if (data.type === 'always') return true;
    
    if (data.type === 'message_contains' && data.config?.keywords && Array.isArray(data.config.keywords)) {
      const lowerMessage = message.toLowerCase();
      return data.config.keywords.some((keyword: string) => 
        lowerMessage.includes(keyword.toLowerCase())
      );
    }
    
    return false;
  }, []);

  const executeNode = useCallback(async (nodeId: string, userMessage?: string) => {
    const node = findNodeById(nodeId);
    if (!node) return;

    addMessage('system', `Executing: ${node.data.label || node.type}`, nodeId);

    switch (node.type) {
      case 'trigger':
        // Trigger just moves to next node
        const nextFromTrigger = getConnectedNode(nodeId);
        if (nextFromTrigger) {
          setTimeout(() => executeNode(nextFromTrigger), 500);
        }
        break;

      case 'send_message':
        const messageData = node.data;
        let messageToSend = typeof messageData.message === 'string' ? messageData.message : 'Hello!';
        
        // Replace variables in message
        Object.entries(simulationState.variables).forEach(([key, value]) => {
          messageToSend = messageToSend.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
        });
        
        addMessage('bot', messageToSend, nodeId);
        
        // Send quick replies if available
        if (messageData.quickReplies && Array.isArray(messageData.quickReplies) && messageData.quickReplies.length > 0) {
          const quickReplyText = `Quick replies: ${messageData.quickReplies.join(', ')}`;
          setTimeout(() => addMessage('bot', quickReplyText, nodeId), 200);
        }
        
        const nextFromMessage = getConnectedNode(nodeId);
        if (nextFromMessage) {
          setTimeout(() => executeNode(nextFromMessage), 1000);
        }
        break;

      case 'wait_for_reply':
        const waitData = node.data;
        const variableName = typeof waitData.variableName === 'string' ? waitData.variableName : 'reply';
        addMessage('system', `Waiting for user input (variable: ${variableName})`, nodeId);
        setSimulationState(prev => ({
          ...prev,
          currentNodeId: nodeId,
          isWaitingForReply: true,
          waitingVariableName: variableName,
        }));
        break;

      case 'route_by_keyword':
        const routeData = node.data;
        if (!userMessage) {
          addMessage('system', 'Route by keyword needs user input', nodeId);
          return;
        }

        const lowerMessage = userMessage.toLowerCase();
        let matchedRoute = null;

        // Check each route for keyword matches
        if (routeData.routes && Array.isArray(routeData.routes)) {
          for (const route of routeData.routes) {
            if (route.keywords && Array.isArray(route.keywords)) {
              if (route.keywords.some((keyword: string) => 
                lowerMessage.includes(keyword.toLowerCase())
              )) {
                matchedRoute = route.next;
                addMessage('system', `Matched keywords: ${route.keywords.join(', ')} → routing to ${route.next}`, nodeId);
                break;
              }
            }
          }
        }

        // Execute matched route or fallback
        const nextFromRoute = matchedRoute || routeData.fallbackNext || getConnectedNode(nodeId);
        if (nextFromRoute) {
          setTimeout(() => executeNode(nextFromRoute), 500);
        } else {
          addMessage('system', 'No matching route found, flow stopped', nodeId);
        }
        break;

      case 'order_received':
        const orderReceivedData = node.data;
        const orderMessage = typeof orderReceivedData.message === 'string' 
          ? orderReceivedData.message 
          : 'Thank you for your order! We will process it shortly.';
        
        addMessage('system', '📦 Order received - sending confirmation', nodeId);
        addMessage('bot', orderMessage, nodeId);
        
        if (orderReceivedData.showPayNowButton === true) {
          addMessage('system', '💳 Showing Pay Now button', nodeId);
          addMessage('bot', 'Click the button below to complete your payment.', nodeId);
        }
        
        // Move to next node
        const nextOrderNode = getConnectedNode(nodeId);
        if (nextOrderNode) {
          setTimeout(() => executeNode(nextOrderNode), 500);
        }
        break;

      case 'end':
        const endData = node.data;
        const reason = typeof endData.reason === 'string' ? endData.reason : 'No reason provided';
        addMessage('system', `Flow ended. Reason: ${reason}`, nodeId);
        setSimulationState(prev => ({
          ...prev,
          currentNodeId: null,
          isWaitingForReply: false,
        }));
        break;

      default:
        addMessage('system', `Unknown node type: ${node.type}`, nodeId);
    }
  }, [findNodeById, getConnectedNode, addMessage, simulationState.variables]);

  const handleUserMessage = useCallback(async () => {
    if (!userInput.trim()) return;

    addMessage('user', userInput);
    const message = userInput;
    setUserInput('');

    if (simulationState.isWaitingForReply && simulationState.currentNodeId) {
      // Handle reply to wait_for_reply node
      const variableName = simulationState.waitingVariableName || 'reply';
      
      setSimulationState(prev => ({
        ...prev,
        variables: {
          ...prev.variables,
          [variableName]: message,
        },
        isWaitingForReply: false,
        waitingVariableName: undefined,
      }));

      addMessage('system', `Stored "${message}" in variable: ${variableName}`);

      // Continue to next node
      const nextNode = getConnectedNode(simulationState.currentNodeId);
      if (nextNode) {
        setTimeout(() => executeNode(nextNode, message), 500);
      }
    } else {
      // Look for trigger nodes that match this message
      const triggerNodes = nodes.filter(node => node.type === 'trigger');
      let matchedTrigger = null;

      for (const trigger of triggerNodes) {
        if (evaluateTrigger(trigger, message)) {
          matchedTrigger = trigger;
          break;
        }
      }

      if (matchedTrigger) {
        addMessage('system', `Trigger matched: ${matchedTrigger.data.label || matchedTrigger.type}`);
        setSimulationState(prev => ({ ...prev, currentNodeId: matchedTrigger!.id }));
        setTimeout(() => executeNode(matchedTrigger.id, message), 500);
      } else {
        addMessage('system', 'No matching trigger found');
      }
    }
  }, [userInput, simulationState, nodes, evaluateTrigger, executeNode, getConnectedNode, addMessage]);

  const resetSimulation = useCallback(() => {
    setSimulationState({
      currentNodeId: null,
      variables: {},
      messages: [],
      isWaitingForReply: false,
    });
    setUserInput('');
  }, []);

  const startFlow = useCallback(() => {
    resetSimulation();
    const triggerNodes = nodes.filter(node => node.type === 'trigger');
    
    if (triggerNodes.length > 0) {
      addMessage('system', 'Flow simulation started. Send a message to trigger the flow.');
    } else {
      addMessage('system', 'No trigger nodes found. Please add a trigger node to start the flow.');
    }
  }, [nodes, resetSimulation, addMessage]);

  const getCurrentNodeInfo = () => {
    if (!simulationState.currentNodeId) return null;
    const node = findNodeById(simulationState.currentNodeId);
    return node ? `Current: ${node.data.label || node.type}` : null;
  };

  return (
    <div className="w-96 border-l border-dashboard-border bg-card h-full flex flex-col">
      <Card className="h-full rounded-none border-0">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Play className="w-5 h-5 text-green-600" />
              <CardTitle className="text-lg">Flow Simulator</CardTitle>
            </div>
            <Button onClick={onClose} size="sm" variant="ghost">
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex space-x-2">
            <Button onClick={startFlow} size="sm" variant="outline" className="flex-1">
              <Play className="w-4 h-4 mr-2" />
              Start
            </Button>
            <Button onClick={resetSimulation} size="sm" variant="outline">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          {getCurrentNodeInfo() && (
            <Badge variant="outline" className="w-fit">
              {getCurrentNodeInfo()}
            </Badge>
          )}
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages Area */}
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-3">
              {simulationState.messages.map((message) => (
                <div key={message.id} className="flex items-start space-x-2">
                  <div className="flex-shrink-0 mt-1">
                    {message.type === 'user' && <User className="w-4 h-4 text-blue-600" />}
                    {message.type === 'bot' && <Bot className="w-4 h-4 text-green-600" />}
                    {message.type === 'system' && <MessageSquare className="w-4 h-4 text-gray-500" />}
                  </div>
                  <div className="flex-1">
                    <div className={`p-2 rounded-lg text-sm ${
                      message.type === 'user' 
                        ? 'bg-blue-100 text-blue-900 ml-8'
                        : message.type === 'bot'
                        ? 'bg-green-100 text-green-900 mr-8'
                        : 'bg-gray-100 text-gray-700 text-xs'
                    }`}>
                      {message.content}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Variables Display */}
          {Object.keys(simulationState.variables).length > 0 && (
            <div className="border-t p-4">
              <h4 className="text-sm font-medium mb-2">Variables:</h4>
              <div className="space-y-1">
                {Object.entries(simulationState.variables).map(([key, value]) => (
                  <div key={key} className="text-xs">
                    <span className="font-mono">{key}</span>: {String(value)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t p-4">
            <div className="flex space-x-2">
              <Input
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={
                  simulationState.isWaitingForReply 
                    ? `Reply with ${simulationState.waitingVariableName}...`
                    : "Type a message..."
                }
                onKeyPress={(e) => e.key === 'Enter' && handleUserMessage()}
                className="flex-1"
              />
              <Button onClick={handleUserMessage} size="sm">
                Send
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
