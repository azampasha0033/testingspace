
import React, { useState } from 'react';
import { X, Send, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Node, Edge } from '@xyflow/react';

interface FlowSimulatorProps {
  nodes: Node[];
  edges: Edge[];
  onClose: () => void;
}

interface SimulationMessage {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  triggeredNode?: string;
}

interface NodeConfig {
  keywords?: string[];
  message?: string;
  templateName?: string;
  templateId?: string;
}

export const FlowSimulator: React.FC<FlowSimulatorProps> = ({
  nodes,
  edges,
  onClose,
}) => {
  const [messages, setMessages] = useState<SimulationMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [currentNode, setCurrentNode] = useState<string | null>(null);

  const getNodeConfig = (node: Node): NodeConfig => {
    return (node.data.config as NodeConfig) || {};
  };

  const simulateMessage = (userMessage: string) => {
    // Add user message
    const userMsg: SimulationMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: userMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);

    // Find matching trigger or condition nodes
    const matchedNode = findMatchingNode(userMessage);
    
    if (matchedNode) {
      setCurrentNode(matchedNode.id);
      
      // Find connected response nodes
      const responseNodes = findResponseNodes(matchedNode.id);
      
      responseNodes.forEach((responseNode, index) => {
        setTimeout(() => {
          const botMsg: SimulationMessage = {
            id: `bot-${Date.now()}-${index}`,
            type: 'bot',
            content: getNodeResponse(responseNode),
            timestamp: new Date(),
            triggeredNode: responseNode.id,
          };
          setMessages(prev => [...prev, botMsg]);
        }, 500 * (index + 1));
      });
    } else {
      // No matching node found
      setTimeout(() => {
        const botMsg: SimulationMessage = {
          id: `bot-${Date.now()}`,
          type: 'bot',
          content: 'Sorry, I didn\'t understand that. Please try again.',
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botMsg]);
      }, 500);
    }
  };

  const findMatchingNode = (message: string): Node | null => {
    const lowerMessage = message.toLowerCase();
    
    // Check trigger nodes first
    for (const node of nodes) {
      if (node.type === 'trigger' && node.data.type === 'message_contains') {
        const config = getNodeConfig(node);
        const keywords = config.keywords || [];
        if (keywords.some((keyword: string) => lowerMessage.includes(keyword.toLowerCase()))) {
          return node;
        }
      }
    }

    // Check condition nodes
    for (const node of nodes) {
      if (node.type === 'condition') {
        const config = getNodeConfig(node);
        const keywords = config.keywords || [];
        if (keywords.some((keyword: string) => lowerMessage.includes(keyword.toLowerCase()))) {
          return node;
        }
      }
    }

    // Check template nodes with keywords
    for (const node of nodes) {
      if (node.type === 'template') {
        const config = getNodeConfig(node);
        const keywords = config.keywords || [];
        if (keywords.some((keyword: string) => lowerMessage.includes(keyword.toLowerCase()))) {
          return node;
        }
      }
    }

    return null;
  };

  const findResponseNodes = (nodeId: string): Node[] => {
    const connectedEdges = edges.filter(edge => edge.source === nodeId);
    const responseNodes: Node[] = [];

    connectedEdges.forEach(edge => {
      const targetNode = nodes.find(node => node.id === edge.target);
      if (targetNode) {
        responseNodes.push(targetNode);
      }
    });

    return responseNodes;
  };

  const getNodeResponse = (node: Node): string => {
    const config = getNodeConfig(node);
    
    switch (node.type) {
      case 'action':
        return config.message || 'Action executed';
      case 'template':
        return config.templateName 
          ? `Template: ${config.templateName}` 
          : 'Template message sent';
      default:
        return `Executed ${node.type} node: ${node.data.label}`;
    }
  };

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      simulateMessage(inputMessage.trim());
      setInputMessage('');
    }
  };

  const resetSimulation = () => {
    setMessages([]);
    setCurrentNode(null);
  };

  return (
    <Card className="w-96 border-l border-dashboard-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center">
          <MessageSquare className="w-5 h-5 mr-2" />
          Flow Simulator
        </CardTitle>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={resetSimulation}>
            Reset
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentNode && (
          <div className="p-2 bg-muted rounded">
            <Badge variant="outline">Current Node: {currentNode}</Badge>
          </div>
        )}

        <ScrollArea className="h-64 border rounded p-2">
          <div className="space-y-2">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground text-sm py-8">
                Start typing to test your flow...
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-2 rounded text-sm ${
                    msg.type === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  {msg.content}
                  {msg.triggeredNode && (
                    <div className="text-xs opacity-70 mt-1">
                      via {msg.triggeredNode}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="flex space-x-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type a test message..."
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <Button onClick={handleSendMessage} size="sm">
            <Send className="w-4 h-4" />
          </Button>
        </div>

        <div className="text-xs text-muted-foreground">
          <p className="mb-1">Test keywords:</p>
          <div className="flex flex-wrap gap-1">
            {nodes
              .filter(node => {
                const config = getNodeConfig(node);
                return config.keywords && config.keywords.length > 0;
              })
              .flatMap(node => {
                const config = getNodeConfig(node);
                return config.keywords || [];
              })
              .filter((keyword, index, arr) => arr.indexOf(keyword) === index)
              .map((keyword: string) => (
                <Badge key={keyword} variant="outline" className="text-xs cursor-pointer" 
                       onClick={() => setInputMessage(keyword)}>
                  {keyword}
                </Badge>
              ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
