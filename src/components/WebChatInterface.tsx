import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, MessageCircle, ShoppingCart } from 'lucide-react';
import { webChatSocketService } from '@/services/webChatSocketService';
import { webChatService, WebChatMessage } from '@/services/webChatService';
import { cn } from '@/lib/utils';

interface WebChatInterfaceProps {
  clientId: string;
  chatId: string;
  onClose?: () => void;
}

export const WebChatInterface: React.FC<WebChatInterfaceProps> = ({
  clientId,
  chatId,
  onClose
}) => {
  const [messages, setMessages] = useState<WebChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize socket connection and fetch history
  useEffect(() => {
    const initializeChat = async () => {
      // Connect to socket
      webChatSocketService.connect();
      
      // Join client room
      webChatSocketService.joinClientRoom(clientId);
      
      // Fetch chat history
      try {
        const history = await webChatService.fetchChatHistory(clientId, chatId);
        setMessages(history);
      } catch (error) {
        console.error('❌ Failed to fetch chat history:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeChat();

    // Set up socket event listeners
    const handleConnect = () => {
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleNewMessage = (data: any) => {
      // Only process web channel messages
      if (data.channel === 'web') {
        const newMessage: WebChatMessage = {
          id: data.id || Date.now().toString(),
          body: data.body || data.message || '',
          fromAgent: false,
          timestamp: data.timestamp || Date.now(),
          channel: data.channel,
          chatId: data.chatId || chatId,
          clientId: data.clientId || clientId,
        };
        
        setMessages(prev => [...prev, newMessage]);
      }
    };

    webChatSocketService.on('connect', handleConnect);
    webChatSocketService.on('disconnect', handleDisconnect);
    webChatSocketService.on('new-message', handleNewMessage);

    return () => {
      webChatSocketService.off('connect', handleConnect);
      webChatSocketService.off('disconnect', handleDisconnect);
      webChatSocketService.off('new-message', handleNewMessage);
    };
  }, [clientId, chatId]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !isConnected) return;

    // Add message to local state immediately
    const agentMessage: WebChatMessage = {
      id: Date.now().toString(),
      body: newMessage,
      fromAgent: true,
      timestamp: Date.now(),
      chatId,
      clientId,
    };

    setMessages(prev => [...prev, agentMessage]);

    // Send via socket
    webChatSocketService.sendAgentReply(clientId, chatId, newMessage);

    // Clear input
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <Card className="h-[600px] flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <MessageCircle className="h-5 w-5 animate-pulse" />
          <span>Loading chat...</span>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="flex-shrink-0 pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Web Chat - {clientId}
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-2 h-2 rounded-full",
              isConnected ? "bg-green-500" : "bg-red-500"
            )} />
            <span className="text-sm text-muted-foreground">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
            {onClose && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                ×
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.fromAgent ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[70%] rounded-lg px-3 py-2 text-sm",
                    message.fromAgent
                      ? "bg-primary text-primary-foreground ml-4"
                      : "bg-muted text-foreground mr-4"
                  )}
                >
                  {message.type === 'order' && message.orderInfo ? (
                    <div className="space-y-2 min-w-[250px]">
                      <div className="flex items-center space-x-2 pb-2 border-b border-border/20">
                        <ShoppingCart className="w-4 h-4" />
                        <span className="font-semibold">Order Details</span>
                      </div>
                      <div className="space-y-1">
                        {message.orderInfo.products.map((product, idx) => (
                          <div key={idx} className="flex justify-between items-start text-xs">
                            <div className="flex-1">
                              <div className="font-medium">{product.name}</div>
                              <div className="opacity-75">
                                {product.quantity} × {message.orderInfo!.currency} {(product.price / 100).toFixed(2)}
                              </div>
                            </div>
                            <div className="font-medium">
                              {message.orderInfo!.currency} {((product.price * product.quantity) / 100).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2 border-t border-border/20 space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="opacity-75">Subtotal:</span>
                          <span>{message.orderInfo.currency} {(message.orderInfo.subtotal / 100).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Total:</span>
                          <span>{message.orderInfo.currency} {(message.orderInfo.total / 100).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap break-words">
                      {message.body}
                    </div>
                  )}
                  <div
                    className={cn(
                      "text-xs mt-1 opacity-70",
                      message.fromAgent ? "text-right" : "text-left"
                    )}
                  >
                    {formatTime(message.timestamp)}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1"
              disabled={!isConnected}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || !isConnected}
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          {!isConnected && (
            <p className="text-xs text-red-500 mt-2">
              Disconnected from server. Reconnecting...
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};