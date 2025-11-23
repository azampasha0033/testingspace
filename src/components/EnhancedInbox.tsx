import React, { useState, useRef, useEffect } from 'react';
import { useChats } from '@/hooks/useChats';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Loader2, Send, Paperclip, Image, Video, FileText, Smile, Search, MoreVertical, Phone, VideoIcon, Info, UserPlus, ShoppingCart } from 'lucide-react';
import { MessageTicks } from './MessageTicks';
import SessionExpiredError from './SessionExpiredError';
import { ChatTransferDialog } from './ChatTransferDialog';
import { CustomerOrdersDialog } from './CustomerOrdersDialog';
import { toast } from '@/components/ui/use-toast';

const EnhancedInbox = () => {
  const {
    chats,
    selectedChat,
    messages,
    loading,
    error,
    messagesLoading,
    hasMoreMessages,
    sessionExpired,
    selectChat,
    loadMoreMessages,
    refetchChats,
    sendMessage
  } = useChats();

  const [messageText, setMessageText] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isAttachmentOpen, setIsAttachmentOpen] = useState(false);
  const [isOrdersDialogOpen, setIsOrdersDialogOpen] = useState(false);
  const messageAreaRef = useRef<HTMLDivElement>(null);

  const getClientId = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      return user.clientId;
    }
    return '';
  };

  useEffect(() => {
    // Scroll to bottom on initial message load and when new messages are added
    if (messageAreaRef.current) {
      messageAreaRef.current.scrollTop = messageAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (messageText.trim() && selectedChat) {
      try {
        await sendMessage({ message: messageText });
        setMessageText(''); // Clear input after sending
      } catch (err) {
        console.error('Failed to send message:', err);
        toast({
          title: "Send Failed",
          description: err instanceof Error ? err.message : "Failed to send message",
          variant: "destructive",
        });
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault(); // Prevent newline in input
      handleSendMessage();
    }
  };

  const handleLoadMore = () => {
    if (selectedChat) {
      loadMoreMessages(selectedChat.id);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading conversations...</span>
        </div>
      </div>
    );
  }

  // Check for session expiry first - either from sessionExpired flag or specific error messages
  if (sessionExpired || (error && (error.includes('session has expired') || error.includes('HTTP error! status: 503') || error.includes('restarting or not ready')))) {
    return <SessionExpiredError onRetry={refetchChats} />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          <p className="text-red-500">{error}</p>
          <Button onClick={refetchChats} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      {/* Chat List */}
      <div className="w-96 border-r bg-secondary">
        <Card className="h-full rounded-none shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg">Chats</CardTitle>
            <Button variant="ghost" size="sm">
              <Search className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-80px)]">
              <div className="p-4">
                {chats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`flex items-center space-x-4 py-3 rounded-md hover:bg-accent cursor-pointer ${selectedChat?.id === chat.id ? 'bg-accent' : ''
                      }`}
                    onClick={() => selectChat(chat)}
                  >
                    <Avatar>
                      <AvatarImage src={`https://avatar.vercel.sh/${chat.name}.png`} />
                      <AvatarFallback>{chat.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium leading-none">{chat.name}</p>
                        {chat.unreadCount > 0 && (
                          <Badge variant="secondary">{chat.unreadCount}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {chat.lastMessage && chat.lastMessage.length > 35 
                          ? `${chat.lastMessage.substring(0, 35)}...` 
                          : chat.lastMessage}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Message Area */}
      <div className="flex-1 flex flex-col bg-background">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-secondary">
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
                <Avatar>
                  <AvatarImage src={`https://avatar.vercel.sh/${selectedChat.name}.png`} />
                  <AvatarFallback>{selectedChat.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <CardTitle className="text-lg">{selectedChat.name}</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    {/* Online Status or Last Seen */}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => setIsOrdersDialogOpen(true)} title="View Customer Orders">
                  <ShoppingCart className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Info className="h-4 w-4" />
                </Button>
                <ChatTransferDialog
                  chatId={selectedChat.id}
                  clientId={getClientId()}
                  onTransferComplete={() => {
                    refetchChats();
                    selectChat(null);
                  }}
                  trigger={
                    <Button variant="ghost" size="sm" title="Transfer Chat">
                      <UserPlus className="h-4 w-4" />
                    </Button>
                  }
                />
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={async () => {
                    await fetch(`/api/chats/${selectedChat.id}/end`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ 
                        clientId: getClientId()
                      })
                    });
                  }}
                >
                  End Chat
                </Button>
              </div>
            </CardHeader>

            <Separator />

            {/* Message Display Area */}
            <div 
              className="flex-1 overflow-y-auto p-4 space-y-2"
              ref={messageAreaRef}
              style={{ maxHeight: 'calc(100vh - 160px)' }}
            >
              {messagesLoading && hasMoreMessages && (
                <div className="flex justify-center py-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              )}
              {messages.length === 0 && !messagesLoading ? (
                <div className="text-center text-muted-foreground mt-4">
                  No messages in this conversation.
                </div>
              ) : null}
              {messages.map((message) => {
                // Debug logging for order messages
                if (message.type === 'order') {
                  console.log('🛒 Rendering order message in UI:', {
                    id: message.id,
                    type: message.type,
                    hasOrderInfo: !!message.orderInfo,
                    orderInfo: message.orderInfo,
                    body: message.body
                  });
                }
                
                return (
                <div
                  key={message.id}
                  className={`mb-2 flex flex-col ${message.fromMe ? 'items-end' : 'items-start'
                    }`}
                >
                  <div
                    className={`rounded-xl px-4 py-2 text-sm shadow-md ${message.fromMe
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground'
                      }`}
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
                    ) : message.body ? (
                      message.body
                    ) : null}
                    <div className="flex items-center justify-end space-x-1 mt-1 text-xs opacity-75">
                      <time>
                        {new Date(message.timestamp * 1000).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </time>
                      {message.fromMe && <MessageTicks ack={message.ack} />}
                    </div>
                  </div>
                </div>
              );
              })}
              {hasMoreMessages && (
                <div className="flex justify-center py-2">
                  <Button variant="outline" size="sm" onClick={handleLoadMore} disabled={messagesLoading}>
                    Load More
                  </Button>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => setIsAttachmentOpen(!isAttachmentOpen)}>
                    <Paperclip className="h-5 w-5" />
                  </Button>
                  <Input
                    placeholder="Type a message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    onKeyDown={handleKeyDown}
                  />
                  <Button variant="ghost" size="icon" onClick={handleSendMessage}>
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <Card className="max-w-md">
              <CardContent className="text-center">
                <CardTitle>Select a chat to start messaging</CardTitle>
                <p className="text-muted-foreground">Choose a conversation from the list to view messages and send new ones.</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Customer Orders Dialog */}
      {selectedChat && (
        <CustomerOrdersDialog
          open={isOrdersDialogOpen}
          onOpenChange={setIsOrdersDialogOpen}
          customerId={selectedChat.id}
          clientId={getClientId()}
        />
      )}
    </div>
  );
};

export default EnhancedInbox;
