
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  ChangeEvent,
} from 'react';
import {
  MessageSquare,
  Phone,
  Video,
  Search,
  Bell,
  Send,
  Image,
  File,
  Plus,
  X,
  BarChart3,
  UserCog,
  ShoppingCart
} from 'lucide-react';
import { MessageTicks } from './MessageTicks';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery } from 'usehooks-ts';

import { ChatContact } from '@/services/chatService';
import { ChatMessage } from '@/types/chat';
import { useChats } from '@/hooks/useChats';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { CustomerOrdersDialog } from './CustomerOrdersDialog';
import { API_CONFIG } from '@/config/api';

interface ChatProps {
  chat: ChatContact;
  selected: boolean;
  onClick: (chat: ChatContact) => void;
}

const Chat: React.FC<ChatProps> = ({ chat, selected, onClick }) => {
  return (
    <Button
      variant="ghost"
      className={`justify-start rounded-none p-3 text-left ${selected ? 'bg-secondary hover:bg-secondary' : 'hover:bg-muted'
        }`}
      onClick={() => onClick(chat)}
    >
      <div className="mr-3 relative">
        <Avatar className="h-8 w-8">
          <AvatarImage src={chat.profilePicUrl || ''} />
          <AvatarFallback>{chat.name?.charAt(0)}</AvatarFallback>
        </Avatar>
        {chat.unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 rounded-full px-2 py-0.5 text-xs"
          >
            {chat.unreadCount}
          </Badge>
        )}
      </div>
      <div className="flex-1">
        <div className="truncate font-medium">{chat.name}</div>
        <div className="text-sm text-muted-foreground">
          {chat.lastMessage && chat.lastMessage.length > 35 
            ? `${chat.lastMessage.substring(0, 35)}...` 
            : chat.lastMessage}
        </div>
      </div>
    </Button>
  );
};

const Message: React.FC<{ message: ChatMessage }> = ({ message }) => {
  return (
    <div className={`mb-2 flex flex-col ${message.fromMe ? 'items-end' : 'items-start'}`}>
      <div
        className={`rounded-lg px-3 py-2 text-sm ${message.fromMe
          ? 'bg-primary text-primary-foreground'
          : 'bg-muted'
          }`}
        style={{ maxWidth: '75%' }}
      >
        {message.hasMedia && message.mediaUrl ? (
          message.type === 'image' ? (
            <img src={message.mediaUrl} alt="Media" style={{ height: '300px', width: '300px', objectFit: 'cover' }} />
          ) : message.type === 'video' ? (
            <video src={message.mediaUrl} controls style={{ height: '300px', width: '300px' }} />
          ) : (
            <a href={message.mediaUrl} target="_blank" rel="noopener noreferrer">
              View {message.type}
            </a>
          )
        ) : null}
        {message.type === 'call_log' && (
          <div className="p-3 bg-secondary/10 rounded-lg border">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-full ${!message.fromMe ? 'bg-destructive/10' : 'bg-primary/10'}`}>
                <Phone className={`w-4 h-4 ${!message.fromMe ? 'text-destructive' : 'text-primary'}`} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">
                  {!message.fromMe ? 'Missed voice call' : 'Voice call'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {!message.fromMe ? 'Click to call back' : '15 secs'}
                </div>
              </div>
            </div>
          </div>
        )}
        {message.type === 'order' && message.orderInfo && (
          <div className="p-3 bg-card rounded-lg border border-border space-y-2 min-w-[250px]">
            <div className="flex items-center space-x-2 pb-2 border-b border-border">
              <ShoppingCart className="w-4 h-4 text-primary" />
              <span className="font-semibold">Order Details</span>
            </div>
            <div className="space-y-1">
              {message.orderInfo.products.map((product, idx) => (
                <div key={idx} className="flex justify-between items-start text-xs">
                  <div className="flex-1">
                    <div className="font-medium">{product.name}</div>
                    <div className="text-muted-foreground">
                      {product.quantity} × {message.orderInfo!.currency} {(product.price / 100).toFixed(2)}
                    </div>
                  </div>
                  <div className="font-medium">
                    {message.orderInfo!.currency} {((product.price * product.quantity) / 100).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-border space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Subtotal:</span>
                <span>{message.orderInfo.currency} {(message.orderInfo.subtotal / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total:</span>
                <span>{message.orderInfo.currency} {(message.orderInfo.total / 100).toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
        {message.body && message.body}
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <span>{new Date(message.timestamp * 1000).toLocaleTimeString()}</span>
        {message.fromMe && <MessageTicks ack={message.ack} />}
      </div>
    </div>
  );
};

const EmojiPicker: React.FC<{ onEmojiSelect: (emoji: string) => void }> = ({ onEmojiSelect }) => {
  const emojis = ['😊', '😂', '😍', '👍', '🤔', '🎉', '❤️', '🙏', '🔥', '💯'];

  return (
    <div className="flex gap-2 p-2 bg-background border rounded-md">
      {emojis.map((emoji) => (
        <Button
          key={emoji}
          variant="ghost"
          size="sm"
          onClick={() => onEmojiSelect(emoji)}
        >
          {emoji}
        </Button>
      ))}
    </div>
  );
};

const FilePreview: React.FC<{ file: File | null; onRemove: () => void }> = ({ file, onRemove }) => {
  if (!file) return null;

  return (
    <div className="p-4 border rounded-md bg-muted/50">
      <div className="flex items-center justify-between">
        <div className="font-medium text-sm">{file.name}</div>
        <Button variant="ghost" size="sm" onClick={onRemove}>
          <X className="w-4 h-4" />
        </Button>
      </div>
      <div className="text-xs text-muted-foreground">
        {file.type} - {(file.size / 1024).toFixed(2)} KB
      </div>
    </div>
  );
};

const Inbox = () => {
  const navigate = useNavigate();
  const matches = useMediaQuery('(max-width: 768px)');
  const { toast } = useToast()

  // Check if user is admin (not agent)
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user?.role !== 'agent';
  
  console.log('User role check:', { role: user?.role, isAdmin });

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

  const [newMessage, setNewMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollIntroText, setPollIntroText] = useState('');
  const [allowMultipleAnswers, setAllowMultipleAnswers] = useState(false);
  const [isOrdersDialogOpen, setIsOrdersDialogOpen] = useState(false);

  const getClientId = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      return user.clientId;
    }
    return '';
  };

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      })
    }
  }, [error, toast]);

  useEffect(() => {
    if (sessionExpired) {
      toast({
        title: "Session Expired",
        description: "Your session has expired. Please reconnect WhatsApp.",
        variant: "destructive",
      })
    }
  }, [sessionExpired, toast]);

  const handleChatHandover = async () => {
    if (!selectedChat) return;

    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/assign-chat/${selectedChat.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          body: JSON.stringify({
            clientId: user.clientId || user._id,
            assignToAdmin: true,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to hand over chat');
      }

      toast({
        title: 'Chat Handed Over',
        description: 'The chat has been successfully handed over to admin.',
      });
    } catch (error) {
      console.error('Error handing over chat:', error);
      toast({
        title: 'Handover Failed',
        description:
          error instanceof Error ? error.message : 'Failed to hand over chat',
        variant: 'destructive',
      });
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() && !selectedFile) return;

    try {
      if (selectedFile) {
        // Upload file and send media message
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('upload_preset', 'whatsapp-clone');

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/upload`,
          {
            method: 'POST',
            body: formData,
          }
        );

        const data = await response.json();

        if (data.secure_url) {
          await sendMessage({
            type: selectedFile.type.startsWith('image')
              ? 'image'
              : selectedFile.type.startsWith('video')
                ? 'video'
                : selectedFile.type.startsWith('audio')
                  ? 'audio'
                  : 'document',
            mediaUrl: data.secure_url,
            fileName: selectedFile.name,
            message: newMessage.trim() || undefined,
          });
        } else {
          toast({
            title: "Upload Failed",
            description: "Failed to upload file. Please try again.",
            variant: "destructive",
          })
          return;
        }
      } else {
        // Send text message
        await sendMessage({ message: newMessage });
      }

      setNewMessage('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Reset file input
      }
      setShowEmojiPicker(false);
    } catch (err) {
      console.error('Error sending message:', err);
      toast({
        title: "Send Failed",
        description: err instanceof Error ? err.message : "Failed to send message",
        variant: "destructive",
      })
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setNewMessage(newMessage + emoji);
    setShowEmojiPicker(false);
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset file input
    }
  };

  const addPollOption = () => {
    if (pollOptions.length < 10) { // Limit to 10 options
      setPollOptions([...pollOptions, '']);
    }
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) { // Keep minimum 2 options
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const updatePollOption = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const handleSendPoll = async () => {
    if (!pollQuestion.trim()) {
      toast({
        title: "Poll question required",
        description: "Please enter a question for your poll",
        variant: "destructive"
      });
      return;
    }

    const validOptions = pollOptions.filter(option => option.trim() !== '');
    if (validOptions.length < 2) {
      toast({
        title: "Poll options required",
        description: "Please provide at least 2 options for your poll",
        variant: "destructive"
      });
      return;
    }

    try {
      await sendMessage({
        type: 'poll',
        question: pollQuestion.trim(),
        options: validOptions,
        introText: pollIntroText.trim() || undefined,
        allowMultipleAnswers
      });

      // Reset poll form
      setPollQuestion('');
      setPollOptions(['', '']);
      setPollIntroText('');
      setAllowMultipleAnswers(false);
      setShowPollCreator(false);

      toast({
        title: "Poll sent",
        description: "Your poll has been sent successfully"
      });
    } catch (error) {
      console.error('Error sending poll:', error);
      toast({
        title: "Failed to send poll",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (matches) {
      // Mobile specific logic
    } else {
      // Desktop specific logic
    }
  }, [matches]);

  if (loading) {
    return <div>Loading chats...</div>;
  }

  return (
    <div className="flex h-screen">
      {/* Chat list */}
      <div className="w-96 border-r flex-shrink-0">
        <div className="p-4">
          <h2 className="text-lg font-semibold">Chats</h2>
          <Input placeholder="Search chats..." className="my-2" />
        </div>
        <Separator />
        <div className="overflow-y-auto h-[calc(100vh-150px)]">
          {chats.map((chat) => (
            <Chat
              key={chat.id}
              chat={chat}
              selected={selectedChat?.id === chat.id}
              onClick={selectChat}
            />
          ))}
        </div>
      </div>

      {/* Chat view */}
      <div className="flex-1 flex flex-col">
        {/* Chat header */}
        {selectedChat ? (
          <>
            <div className="border-b p-4">
              <div className="flex items-center">
                <Button variant="ghost" size="sm" className="mr-2 md:hidden" onClick={() => navigate('/')}>
                  <MessageSquare className="w-4 h-4" />
                </Button>
                <Avatar className="h-8 w-8 mr-3">
                  <AvatarImage src={selectedChat.profilePicUrl || ''} />
                  <AvatarFallback>{selectedChat.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold">{selectedChat.name}</div>
                  <div className="text-sm text-muted-foreground">
                    Last seen recently
                  </div>
                </div>
                <div className="ml-auto flex items-center space-x-1 md:space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setIsOrdersDialogOpen(true)}
                    title="View Customer Orders"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="hidden md:flex">
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="hidden md:flex">
                    <Video className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="hidden md:flex">
                    <Search className="w-4 h-4" />
                  </Button>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="ghost" size="sm" className="hidden md:flex">
                        <Bell className="w-4 h-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80">
                      <h3 className="font-semibold text-sm">Notifications</h3>
                      <Separator className="my-2" />
                      <p className="text-sm text-muted-foreground">
                        No new notifications
                      </p>
                    </PopoverContent>
                  </Popover>
                  {isAdmin && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleChatHandover}
                      title="Hand over chat to admin"
                      className="flex items-center"
                    >
                      <UserCog className="w-4 h-4 md:mr-2" />
                      <span className="hidden md:inline">Hand Over</span>
                    </Button>
                  )}
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={async () => {
                      await fetch(`/api/chats/${selectedChat.id}/end`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ clientId: selectedChat.id })
                      });
                    }}
                    className="flex items-center"
                  >
                    <span className="hidden md:inline">End Chat</span>
                    <X className="w-4 h-4 md:hidden" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Messages view */}
            <div className="flex-1 p-4 overflow-y-auto">
              {messagesLoading && <div>Loading messages...</div>}
              {messages.map((message) => (
                <Message key={message.id} message={message} />
              ))}
              {hasMoreMessages && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => loadMoreMessages(selectedChat.id)}
                  disabled={messagesLoading}
                >
                  Load More
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mr-2" />
            <div className="text-lg text-muted-foreground">
              Select a chat to start messaging
            </div>
          </div>
        )}

        {selectedChat && (
          /* Message input area */
          <div className="border-t bg-background p-4">
            {showPollCreator ? (
              <div className="space-y-4 mb-4 p-4 border rounded-lg bg-muted/50">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Create Poll</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPollCreator(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div>
                  <label className="text-sm font-medium">Intro Text (Optional)</label>
                  <Input
                    value={pollIntroText}
                    onChange={(e) => setPollIntroText(e.target.value)}
                    placeholder="Add context to your poll..."
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Question</label>
                  <Input
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    placeholder="What's your question?"
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Options</label>
                  <div className="space-y-2 mt-1">
                    {pollOptions.map((option, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <Input
                          value={option}
                          onChange={(e) => updatePollOption(index, e.target.value)}
                          placeholder={`Option ${index + 1}`}
                          className="flex-1"
                        />
                        {pollOptions.length > 2 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removePollOption(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    {pollOptions.length < 10 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={addPollOption}
                        className="w-full"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Option
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="multipleAnswers"
                    checked={allowMultipleAnswers}
                    onChange={(e) => setAllowMultipleAnswers(e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="multipleAnswers" className="text-sm">
                    Allow multiple answers
                  </label>
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleSendPoll} className="flex-1">
                    Send Poll
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowPollCreator(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : null}

            <div className="flex items-end gap-2">
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowEmojiPicker(!showEmojiPicker);
                  }}
                  title="Add Emoji"
                >
                  😊
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowPollCreator(true);
                  }}
                  title="Create Poll"
                  className="bg-blue-50 hover:bg-blue-100"
                >
                  <BarChart3 className="w-4 h-4" />
                </Button>
                <label className="cursor-pointer">
                  <Button variant="ghost" size="sm" asChild title="Attach File">
                    <span>📎</span>
                  </Button>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                    onChange={handleFileSelect}
                    ref={fileInputRef}
                  />
                </label>
              </div>
              <div className="flex-1 relative">
                <Textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="min-h-[40px] max-h-[120px] resize-none pr-12"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <Button
                  onClick={handleSendMessage}
                  size="sm"
                  className="absolute right-2 bottom-2 h-8 w-8 p-0"
                  disabled={!newMessage.trim() && !selectedFile}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {showEmojiPicker && (
              <EmojiPicker onEmojiSelect={handleEmojiSelect} />
            )}

            <FilePreview file={selectedFile} onRemove={removeSelectedFile} />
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

export default Inbox;
