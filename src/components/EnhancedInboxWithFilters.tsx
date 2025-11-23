import { useState, useRef, useEffect } from "react";
import {
  Search,
  Phone,
  MoreVertical,
  Send,
  Paperclip,
  Smile,
  Image,
  Video,
  File,
  Tag,
  Plus,
  RefreshCw,
  Loader2,
  UserPlus,
  X,
  ArrowLeft,
  MessageSquarePlus,
  ShoppingCart,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { ImagePopup } from "@/components/ImagePopup";
import { useChats } from "@/hooks/useChats";
import { ChatContact } from "@/services/chatService";
import { useLabels } from "@/hooks/useLabels";
import { MessageTicks } from "@/components/MessageTicks";
import { FilePreview } from "@/components/FilePreview";
import { ChatTransferDialog } from "@/components/ChatTransferDialog";
import { fileUploadService, UploadProgress } from "@/services/fileUploadService";
import { toast } from "@/components/ui/use-toast";
import { SubscriptionUpgradePrompt } from "@/components/SubscriptionUpgradePrompt";
import { useSubscriptionStatus } from "@/hooks/useSubscriptionStatus";
import { API_CONFIG } from "@/config/api";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getClientIdByRole } from "@/utils/roleUtils";

interface AttachedFile {
  file: File;
  uploadProgress: number;
  isUploading: boolean;
  uploadedUrl?: string;
  id: string;
}

export const EnhancedInboxWithFilters = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAgent = user?.role === "agent";
  const permissions = user?.permissions || {};

  const {
    chats,
    selectedChat,
    messages,
    loading,
    error,
    messagesLoading,
    selectChat,
    refetchChats,
    loadMoreMessages,
    hasMoreMessages,
    sendMessage,
  } = useChats();
  const {
    labels,
    loading: labelsLoading,
    createLabel,
    isCreating,
    assignLabel,
    isAssigning,
    removeLabel,
    isRemoving,
  } = useLabels();
  const subscriptionStatus = useSubscriptionStatus();
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedLabel, setSelectedLabel] = useState("all");
  const [showLabelModal, setShowLabelModal] = useState(false);
  const [currentChatIdForLabel, setCurrentChatIdForLabel] = useState<string>("");
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showMobileMessages, setShowMobileMessages] = useState(false);
  const [showNewMessageDialog, setShowNewMessageDialog] = useState(false);
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>([""]);
  const [newMessageText, setNewMessageText] = useState("");
  const [isSendingNewMessage, setIsSendingNewMessage] = useState(false);
  const [selectedContactsForMessage, setSelectedContactsForMessage] = useState<string[]>([]);
  const [searchContactQuery, setSearchContactQuery] = useState("");
  const [messageType, setMessageType] = useState<"message" | "poll" | "media">("message");
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [pollIntroText, setPollIntroText] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaFilename, setMediaFilename] = useState("");
  const [mediaMimetype, setMediaMimetype] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const previousMessagesLength = useRef(0);
  const scrollHeightBeforeLoad = useRef(0);
  const scrollTopBeforeLoad = useRef(0);

  const emojis = ["😀", "😍", "👍", "❤️", "😂", "🔥", "👏", "🙌", "💯", "✨", "😊", "👌"];
  const labelColors = ["#4CAF50", "#2196F3", "#FF9800", "#F44336", "#9C27B0", "#607D8B"];

  // Handle scroll positioning based on the type of message update
  useEffect(() => {
    if (!messagesContainerRef.current || messages.length === 0) return;

    const container = messagesContainerRef.current;

    if (isInitialLoad) {
      // For initial load, scroll to bottom instantly
      setTimeout(() => {
        container.scrollTop = container.scrollHeight;
      }, 0);
      setIsInitialLoad(false);
      previousMessagesLength.current = messages.length;
    } else if (isLoadingMore && messages.length > previousMessagesLength.current) {
      // For loading more messages, maintain the user's relative position
      setTimeout(() => {
        const newScrollHeight = container.scrollHeight;
        const heightDifference = newScrollHeight - scrollHeightBeforeLoad.current;
        // Keep the user at the same relative position by adding the height of new messages
        container.scrollTop = heightDifference;
      }, 100); // Increased delay to ensure DOM is fully updated
      setIsLoadingMore(false);
      previousMessagesLength.current = messages.length;
    } else if (messages.length > previousMessagesLength.current && !isLoadingMore) {
      // For new messages (not loading more), scroll to bottom smoothly
      setTimeout(() => {
        container.scrollTop = container.scrollHeight;
      }, 50);
      previousMessagesLength.current = messages.length;
    }
  }, [messages, isInitialLoad, isLoadingMore]);

  // Reset states when chat changes
  useEffect(() => {
    if (selectedChat) {
      setIsInitialLoad(true);
      setIsLoadingMore(false);
      previousMessagesLength.current = 0;
      scrollHeightBeforeLoad.current = 0;
      scrollTopBeforeLoad.current = 0;
    }
  }, [selectedChat]);

  // Handle scroll to load more messages
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;

    // Check if user is near the top (within 50px) and there are more messages to load
    if (scrollTop <= 50 && hasMoreMessages && !messagesLoading && selectedChat && !isLoadingMore) {
      // Save current scroll position and height before loading new messages
      scrollTopBeforeLoad.current = scrollTop;
      scrollHeightBeforeLoad.current = scrollHeight;
      setIsLoadingMore(true);
      loadMoreMessages(selectedChat.id);
    }
  };

  const filteredChats = chats.filter((chat) => {
    const chatName = chat.name || "";
    const chatPhone = chat.phone || "";

    const matchesSearch = chatName.toLowerCase().includes(searchQuery.toLowerCase()) || chatPhone.includes(searchQuery);

    // Filter by label name if a specific label is selected
    const matchesLabel =
      selectedLabel === "all" ||
      (Array.isArray(chat.labels) && chat.labels.some((label) => label?.name === selectedLabel));

    return matchesSearch && matchesLabel;
  });

  const handleChatSelect = (chat: ChatContact) => {
    selectChat(chat);
    setShowMobileMessages(true);
  };

  const handleBackToChats = () => {
    setShowMobileMessages(false);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() && attachedFiles.length === 0) return;

    try {
      // Check if all files are uploaded
      const allFilesUploaded = attachedFiles.every((af) => af.uploadedUrl);

      if (attachedFiles.length > 0 && !allFilesUploaded) {
        console.warn("Some files are still uploading");
        return;
      }

      if (attachedFiles.length > 0) {
        // Send messages with attachments
        for (const attachedFile of attachedFiles) {
          if (attachedFile.uploadedUrl) {
            let messageType: "image" | "video" | "audio" | "document" = "document";
            if (attachedFile.file.type.startsWith("image/")) messageType = "image";
            else if (attachedFile.file.type.startsWith("video/")) messageType = "video";
            else if (attachedFile.file.type.startsWith("audio/")) messageType = "audio";

            console.log("Sending file message:", {
              type: messageType,
              mediaUrl: attachedFile.uploadedUrl,
              fileName: attachedFile.file.name,
            });

            await sendMessage({
              type: messageType,
              mediaUrl: attachedFile.uploadedUrl,
              message: newMessage.trim() || undefined,
              fileName: attachedFile.file.name,
            });
          }
        }

        // Clear attachments and message after sending
        setAttachedFiles([]);
        setNewMessage("");
      } else {
        // Send text message
        await sendMessage({
          type: "message",
          message: newMessage.trim(),
        });

        setNewMessage("");
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      toast({
        title: "Send Failed",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const MAX_FILE_SIZE = 200 * 1024 * 1024; // 200MB in bytes

    for (const file of files) {
      // Check file size limit
      if (file.size > MAX_FILE_SIZE) {
        toast({
          title: "File Size Limit Exceeded",
          description: `File "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Maximum allowed size is 200MB.`,
          variant: "destructive",
        });
        continue; // Skip this file and continue with next
      }

      const fileId = `${Date.now()}_${Math.random()}`;
      const attachedFile: AttachedFile = {
        file,
        uploadProgress: 0,
        isUploading: true,
        id: fileId,
      };

      setAttachedFiles((prev) => [...prev, attachedFile]);

      try {
        // Start upload with progress tracking
        const uploadResponse = await fileUploadService.uploadFile(file, (progress: UploadProgress) => {
          setAttachedFiles((prev) =>
            prev.map((af) => (af.id === fileId ? { ...af, uploadProgress: progress.percentage } : af)),
          );
        });

        // Update file with uploaded URL - keep it attached
        // Ensure the URL is properly formatted and accessible
        let correctedUrl = uploadResponse.fileUrl;

        // Only replace domain if it's the old railway domain
        if (correctedUrl.includes("whatsclone.up.railway.app")) {
          correctedUrl = uploadResponse.fileUrl.replace("https://whatsclone.up.railway.app", API_CONFIG.CHAT_BASE_URL);
        }

        // Ensure URL is properly formatted with protocol
        if (!correctedUrl.startsWith("http://") && !correctedUrl.startsWith("https://")) {
          correctedUrl = `${API_CONFIG.CHAT_BASE_URL}${correctedUrl.startsWith("/") ? "" : "/"}${correctedUrl}`;
        }

        console.log("Upload response URL:", uploadResponse.fileUrl);
        console.log("Corrected URL:", correctedUrl);

        setAttachedFiles((prev) =>
          prev.map((af) =>
            af.id === fileId
              ? {
                  ...af,
                  isUploading: false,
                  uploadProgress: 100,
                  uploadedUrl: correctedUrl,
                }
              : af,
          ),
        );
      } catch (error) {
        console.error("File upload failed:", error);
        // Remove failed upload
        setAttachedFiles((prev) => prev.filter((af) => af.id !== fileId));
      }
    }

    // Clear the input
    if (event.target) {
      event.target.value = "";
    }
  };

  const handleRemoveFile = (fileId: string) => {
    setAttachedFiles((prev) => prev.filter((af) => af.id !== fileId));
  };

  const handleEmojiSelect = (emoji: string) => {
    setNewMessage((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return "now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hr ago`;

    return date.toLocaleDateString();
  };

  const formatMessageTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const renderMediaContent = (message: any) => {
    if (!message.hasMedia || !message.mediaUrl) return null;

    switch (message.type) {
      case "image":
        return (
          <div className="mb-2">
            <img
              src={message.mediaUrl}
              alt="Image"
              className="rounded-lg cursor-pointer hover:opacity-80 transition-opacity w-full max-w-[350px] h-auto max-h-[400px] object-cover"
              onClick={() => {
                setSelectedImage(message.mediaUrl);
                setShowImageModal(true);
              }}
            />
          </div>
        );
      case "video":
        return (
          <div className="mb-2">
            <video src={message.mediaUrl} controls className="rounded-lg w-full max-w-[350px] h-auto max-h-[400px]" />
          </div>
        );
      case "document":
        return (
          <div className="mb-2 p-3 bg-white/20 rounded-lg border">
            <div className="flex items-center space-x-2">
              <File className="w-5 h-5 text-blue-600" />
              <div className="flex-1">
                <a href={message.mediaUrl} download className="text-sm font-medium text-blue-600 hover:underline block">
                  Download Document
                </a>
              </div>
            </div>
          </div>
        );
      case "ptt":
      case "audio":
        return (
          <div className="mb-2 p-3 bg-white/10 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
              </div>
              <span className="text-sm font-medium">Voice Message</span>
            </div>
            <audio src={message.mediaUrl} controls className="w-full max-w-[320px]" preload="metadata" />
          </div>
        );
      case "call_log":
        return (
          <div className="mb-2 p-3 bg-secondary/10 rounded-lg border">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-destructive/10">
                <Phone className="w-4 h-4 text-destructive" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">Got a Call</div>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="mb-2 p-2 bg-white/20 rounded border">
            <div className="flex items-center space-x-2">
              <File className="w-4 h-4" />
              <a href={message.mediaUrl} download className="text-xs text-blue-600 hover:underline">
                Download File
              </a>
            </div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p>Loading chats...</p>
        </div>
      </div>
    );
  }

  if (error) {
    let errorMessage = error;
    const isPlanLimitError = error.includes("Message limit reached for your plan.");

    if (isPlanLimitError) {
      errorMessage =
        "🚫 You’ve reached your current plan’s message limit. Please upgrade to continue sending messages.";
    }

    return (
      <div className="h-[calc(100vh-80px)] flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md w-full text-center border border-red-200">
          {/* Icon */}
          <div className="flex justify-center mb-4">
            <div className="bg-red-100 p-4 rounded-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-10 w-10 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01M21 12A9 9 0 113 12a9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>

          <h2 className="text-xl font-semibold text-gray-800 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600 mb-6">{errorMessage}</p>

          <div className="flex justify-center gap-3">
            <Button
              onClick={refetchChats}
              className="bg-[#1B9BD7] hover:bg-[#167fb0] text-white font-medium flex items-center gap-2"
            >
              Retry
            </Button>

            {isPlanLimitError && (
              <Button
                onClick={() => (window.location.href = "/plans")}
                className="bg-green-600 hover:bg-green-700 text-white font-medium flex items-center gap-2"
              >
                Upgrade Plan
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col overflow-hidden">
      {/* Subscription Upgrade Prompt */}
      <SubscriptionUpgradePrompt subscriptionData={subscriptionStatus.activeSubscription} compact={true} />

      <div className="flex flex-1 overflow-hidden">
        {/* Conversations List */}
        <div
          className={`w-full md:w-80 md:min-w-80 border-r border-dashboard-border bg-card flex flex-col h-full ${showMobileMessages ? "hidden md:flex" : "flex"}`}
        >
          {/* Check if agent has chats permission */}
          {isAgent && !permissions.chats ? (
            <div className="p-4 text-center text-muted-foreground">
              <p>No permission to view chats</p>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-dashboard-border space-y-3 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search conversations..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button variant="ghost" size="sm" onClick={refetchChats}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  <Button variant="default" size="sm" onClick={() => setShowNewMessageDialog(true)} title="New Message">
                    <MessageSquarePlus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Filters */}
                <div className="flex gap-2">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="all">All</option>
                    <option value="read">Read</option>
                    <option value="unread">Unread</option>
                  </select>

                  <select
                    value={selectedLabel}
                    onChange={(e) => setSelectedLabel(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-md border border-input bg-background text-sm"
                    disabled={labelsLoading}
                  >
                    <option value="all">{labelsLoading ? "Loading..." : "All Labels"}</option>
                    {labels.map((label) => (
                      <option key={label.id} value={label.name}>
                        {label.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto min-h-0">
                <div className="h-full">
                  {filteredChats.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">No conversations found</div>
                  ) : (
                    filteredChats.map((chat) => (
                      <div
                        key={chat.id}
                        className={`p-4 border-b border-dashboard-border cursor-pointer hover:bg-accent/5 transition-colors ${
                          selectedChat?.id === chat.id ? "bg-accent/10" : ""
                        }`}
                        onClick={() => handleChatSelect(chat)}
                      >
                        <div className="flex items-start space-x-3">
                          <Avatar
                            className="cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={(e) => {
                              if (chat.profilePicUrl) {
                                e.stopPropagation();
                                setFullscreenImage(chat.profilePicUrl);
                              }
                            }}
                          >
                            {chat.profilePicUrl && <AvatarImage src={chat.profilePicUrl} alt={chat.name} />}
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {(chat.name || "Unknown")
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <h3 className="text-sm font-medium truncate [text-wrap:auto]">{chat.name}</h3>

                                {chat.presence === "online" && (
                                  <span className="text-xs text-green-500 flex items-center gap-1">🟢 Online</span>
                                )}
                                {chat.presence === "typing" && (
                                  <span className="text-xs text-blue-500 flex items-center gap-1">✍️ Typing…</span>
                                )}
                                {chat.presence === "recording" && (
                                  <span className="text-xs text-purple-500 flex items-center gap-1">🎙 Recording…</span>
                                )}
                                {chat.presence === "offline" && chat.lastSeen && (
                                  <span className="text-xs text-gray-500">Last seen {formatTime(chat.timestamp)}</span>
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground">{formatTime(chat.timestamp)}</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {chat.lastMessage && chat.lastMessage.length > 35
                                ? `${chat.lastMessage.substring(0, 35)}...`
                                : chat.lastMessage}
                            </p>
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-1 flex-wrap">
                                {chat.unreadCount > 0 && (
                                  <Badge variant="destructive" className="text-xs">
                                    {chat.unreadCount}
                                  </Badge>
                                )}
                                {chat.labels && chat.labels.length > 0 && (
                                  <>
                                    {chat.labels.slice(0, 3).map((label) => (
                                      <Badge
                                        key={label.id}
                                        className="text-xs flex items-center gap-1 px-2 py-0.5 cursor-pointer hover:opacity-80 transition-opacity"
                                        style={
                                          label.color
                                            ? {
                                                backgroundColor: label.color + "20",
                                                color: label.color,
                                                borderColor: label.color + "40",
                                                border: "1px solid",
                                              }
                                            : {
                                                backgroundColor: "hsl(var(--primary) / 0.1)",
                                                color: "hsl(var(--primary))",
                                                borderColor: "hsl(var(--primary) / 0.3)",
                                                border: "1px solid",
                                              }
                                        }
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setCurrentChatIdForLabel(chat.id);
                                          setShowLabelModal(true);
                                        }}
                                      >
                                        <Tag className="w-3 h-3" />
                                        {label.name}
                                      </Badge>
                                    ))}
                                    {chat.labels.length > 3 && (
                                      <Badge
                                        className="text-xs bg-muted text-muted-foreground cursor-pointer hover:opacity-80"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setCurrentChatIdForLabel(chat.id);
                                          setShowLabelModal(true);
                                        }}
                                      >
                                        +{chat.labels.length - 3}
                                      </Badge>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Chat Area */}
        {selectedChat ? (
          <div className={`flex-1 flex flex-col ${!showMobileMessages ? "hidden md:flex" : "flex"}`}>
            {/* Chat Header */}
            <div className="p-4 border-b border-dashboard-border bg-card flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {/* Back button for mobile */}
                <Button variant="ghost" size="sm" className="md:hidden" onClick={handleBackToChats}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <Avatar
                  className="cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => selectedChat.profilePicUrl && setFullscreenImage(selectedChat.profilePicUrl)}
                >
                  {selectedChat.profilePicUrl && (
                    <AvatarImage src={selectedChat.profilePicUrl} alt={selectedChat.name} />
                  )}
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {(selectedChat.name || "Unknown")
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="font-medium">{selectedChat.name}</h2>
                  <p className="text-sm text-muted-foreground">{selectedChat.phone}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCurrentChatIdForLabel(selectedChat.id);
                    setShowLabelModal(true);
                  }}
                  disabled={labelsLoading}
                >
                  <Tag className="h-4 w-4" />
                </Button>
                <ChatTransferDialog
                  chatId={selectedChat.id}
                  clientId={user.role === "agent" ? user.clientId : user._id}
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
              </div>
            </div>

            {/* Messages Container */}
            <div
              className="flex-1 overflow-y-auto px-2 md:px-4 py-2 relative"
              ref={messagesContainerRef}
              onScroll={handleScroll}
              style={{
                backgroundColor: "#f0f2f5",
                backgroundImage: `url("data:image/svg+xml,%3csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3e%3cg fill='none' fill-rule='evenodd'%3e%3cg fill='%23e5e7eb' fill-opacity='0.3'%3e%3ccircle cx='30' cy='30' r='1'/%3e%3c/g%3e%3c/g%3e%3c/svg%3e")`,
              }}
            >
              <div className="w-full h-full flex flex-col">
                {/* Load More Indicator */}
                {isLoadingMore && (
                  <div className="flex justify-center py-2">
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading older messages...
                    </div>
                  </div>
                )}

                {/* Show load more option if there are more messages */}
                {hasMoreMessages && !isLoadingMore && messages.length > 0 && (
                  <div className="flex justify-center py-2">
                    <button
                      onClick={() => {
                        if (selectedChat && !messagesLoading) {
                          setIsLoadingMore(true);
                          loadMoreMessages(selectedChat.id);
                        }
                      }}
                      className="text-sm text-primary hover:text-primary/80 underline"
                    >
                      Load older messages
                    </button>
                  </div>
                )}

                {messagesLoading && messages.length === 0 ? (
                  <div className="flex items-center justify-center flex-1">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="ml-2">Loading messages...</span>
                  </div>
                ) : (
                  <>
                    {hasMoreMessages && (
                      <div className="text-center py-2">
                        {messagesLoading ? (
                          <div className="flex items-center justify-center">
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            <span className="text-xs text-muted-foreground">Loading more messages...</span>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">Scroll up to load more messages</p>
                        )}
                      </div>
                    )}

                    <div className="space-y-1 py-2 flex-1">
                      {messages.map((message, index) => (
                        <div
                          key={message.id}
                          className={`flex w-full mb-2 ${message.fromMe ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`relative max-w-[75%] sm:max-w-[320px] md:max-w-[360px] lg:max-w-[400px] px-3 py-2 rounded-lg shadow-sm ${
                              message.fromMe
                                ? "bg-[#dcf8c6] text-gray-900 rounded-br-none"
                                : "bg-white text-gray-900 border border-gray-200 rounded-bl-none"
                            }`}
                          >
                            {/* Message tail */}
                            <div
                              className={`absolute bottom-0 w-0 h-0 ${
                                message.fromMe
                                  ? "right-[-8px] border-l-[8px] border-l-[#dcf8c6] border-b-[8px] border-b-transparent"
                                  : "left-[-8px] border-r-[8px] border-r-white border-b-[8px] border-b-transparent"
                              }`}
                            />

                            {/* Media Content */}
                            {renderMediaContent(message)}

                            {/* Order Message */}
                            {message.type === 'order' && message.orderInfo ? (
                              <div className="space-y-2 min-w-[250px] mb-1">
                                <div className="flex items-center space-x-2 pb-2 border-b border-gray-200">
                                  <ShoppingCart className="w-4 h-4 text-green-600" />
                                  <span className="font-semibold text-sm">Order Details</span>
                                </div>
                                <div className="space-y-1">
                                  {message.orderInfo.products.map((product, idx) => (
                                    <div key={idx} className="flex justify-between items-start text-xs">
                                      <div className="flex-1">
                                        <div className="font-medium">{product.name}</div>
                                        <div className="text-gray-600">
                                          {product.quantity} × {message.orderInfo!.currency} {(product.price / 100).toFixed(2)}
                                        </div>
                                      </div>
                                      <div className="font-medium">
                                        {message.orderInfo!.currency} {((product.price * product.quantity) / 100).toFixed(2)}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                <div className="pt-2 border-t border-gray-200 space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-600">Subtotal:</span>
                                    <span>{message.orderInfo.currency} {(message.orderInfo.subtotal / 100).toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between font-semibold text-sm">
                                    <span>Total:</span>
                                    <span className="text-green-600">{message.orderInfo.currency} {(message.orderInfo.total / 100).toFixed(2)}</span>
                                  </div>
                                </div>
                              </div>
                            ) : null}

                            {/* Message Text */}
                            {message.body && !message.hasMedia && message.type !== 'order' && (
                              <div className="text-sm break-words leading-relaxed mb-1">{message.body}</div>
                            )}

                            {/* Show body text only if it's not a media type label */}
                            {message.body &&
                              message.hasMedia &&
                              ![
                                "Voice message (PTT)",
                                "Video message",
                                "Image message",
                                "Voice message",
                                "Image",
                                "Video",
                                "Document",
                              ].includes(message.body.trim()) && (
                                <div className="text-sm break-words leading-relaxed mb-1">{message.body}</div>
                              )}

                            {/* Message Time and Status */}
                            <div
                              className={`text-xs flex items-center gap-1 ${
                                message.fromMe ? "text-gray-600 justify-end" : "text-gray-500 justify-end"
                              }`}
                            >
                              <span>{formatMessageTime(message.timestamp)}</span>
                              {message.fromMe && <MessageTicks ack={message.ack} />}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>
            </div>

            {/* Message Input */}
            {isAgent && !permissions.message ? (
              <div className="p-4 border-t border-dashboard-border bg-card text-center text-muted-foreground">
                <p>No permission to send messages</p>
              </div>
            ) : (
              <div className="p-2 md:p-4 border-t border-dashboard-border bg-card">
                {/* File Previews */}
                {attachedFiles.length > 0 && (
                  <div className="mb-3 space-y-2">
                    {attachedFiles.map((attachedFile) => (
                      <FilePreview
                        key={attachedFile.id}
                        file={attachedFile.file}
                        uploadProgress={attachedFile.uploadProgress}
                        isUploading={attachedFile.isUploading}
                        uploadedUrl={attachedFile.uploadedUrl}
                        onRemove={() => handleRemoveFile(attachedFile.id)}
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-end space-x-2">
                  <div className="flex-1">
                    <Textarea
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      className="resize-none text-sm md:text-base"
                      rows={2}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                    />
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-9 w-9 p-0"
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <div className="relative">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="h-9 w-9 p-0"
                      >
                        <Smile className="h-4 w-4" />
                      </Button>
                      {showEmojiPicker && (
                        <div className="absolute bottom-full right-0 mb-2 p-3 bg-card border rounded-lg shadow-lg z-50">
                          <div className="grid grid-cols-6 gap-2">
                            {emojis.map((emoji) => (
                              <Button
                                key={emoji}
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => handleEmojiSelect(emoji)}
                              >
                                {emoji}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <Button
                      onClick={handleSendMessage}
                      className="gradient-primary h-9"
                      disabled={
                        (!newMessage.trim() && attachedFiles.length === 0) || attachedFiles.some((af) => af.isUploading)
                      }
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                  className="hidden"
                  multiple
                />
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-dashboard-bg hidden md:flex">
            <div className="text-center text-muted-foreground">
              <p>Select a conversation to start chatting</p>
            </div>
          </div>
        )}

        {/* Contact Details */}
        {selectedChat && (
          <div className="w-64 border-l border-dashboard-border bg-card p-4 hidden lg:block">
            <Card>
              <CardHeader>
                <CardTitle>Contact Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <Avatar className="w-16 h-16 mx-auto mb-2">
                    <AvatarFallback className="bg-primary/10 text-primary text-lg">
                      {(selectedChat.name || "Unknown")
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-medium">{selectedChat.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedChat.phone}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge variant="outline">Active</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Last seen</span>
                    <span className="text-sm">{formatTime(selectedChat.timestamp)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Messages</span>
                    <span className="text-sm">{messages.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Label Modal */}
        {showLabelModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col">
              <CardHeader>
                <CardTitle>Manage Chat Labels</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 overflow-y-auto flex-1">
                {labelsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    <span className="text-sm text-muted-foreground">Loading labels...</span>
                  </div>
                ) : labels.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">
                      No labels found. Labels can be created from WhatsApp.
                    </p>
                  </div>
                ) : (
                  <>
                    {(() => {
                      const currentChat = chats.find((c) => c.id === currentChatIdForLabel);
                      const activeLabelIds = currentChat?.labels?.map((l) => l.id) || [];

                      return (
                        <div className="space-y-3">
                          {activeLabelIds.length > 0 && (
                            <div>
                              <h3 className="text-sm font-medium mb-2 text-muted-foreground">Active Labels</h3>
                              <div className="space-y-2">
                                {labels
                                  .filter((label) => activeLabelIds.includes(label.id))
                                  .map((label) => (
                                    <div
                                      key={label.id}
                                      className="flex items-center justify-between p-2 rounded-lg border bg-accent/5"
                                    >
                                      <div className="flex items-center space-x-2">
                                        <div
                                          className="w-3 h-3 rounded-full"
                                          style={{ backgroundColor: label.color || "#808080" }}
                                        />
                                        <span className="text-sm font-medium">{label.name}</span>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          if (currentChatIdForLabel) {
                                            removeLabel({ chatId: currentChatIdForLabel, labelId: label.id });
                                          }
                                        }}
                                        disabled={isRemoving}
                                        className="h-8 text-destructive hover:text-destructive"
                                      >
                                        <X className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          <div>
                            <h3 className="text-sm font-medium mb-2 text-muted-foreground">Available Labels</h3>
                            <div className="grid grid-cols-2 gap-2">
                              {labels
                                .filter((label) => !activeLabelIds.includes(label.id))
                                .map((label) => (
                                  <Button
                                    key={label.id}
                                    variant="outline"
                                    className="flex items-center justify-start space-x-2 h-auto py-2"
                                    onClick={() => {
                                      if (currentChatIdForLabel) {
                                        assignLabel({ chatId: currentChatIdForLabel, labelId: label.id });
                                      }
                                    }}
                                    disabled={isAssigning}
                                  >
                                    <div
                                      className="w-3 h-3 rounded-full flex-shrink-0"
                                      style={{ backgroundColor: label.color || "#808080" }}
                                    />
                                    <span className="text-sm truncate">{label.name}</span>
                                  </Button>
                                ))}
                            </div>
                            {activeLabelIds.length === labels.length && (
                              <p className="text-sm text-muted-foreground text-center py-2">
                                All labels are already assigned
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </>
                )}

                <div className="flex justify-end space-x-2 pt-2 border-t">
                  <Button variant="outline" onClick={() => setShowLabelModal(false)}>
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Image Popup */}
        <ImagePopup
          imageUrl={fullscreenImage}
          isOpen={!!fullscreenImage}
          onClose={() => setFullscreenImage(null)}
          alt="Profile Image"
        />

        {/* New Message Dialog */}
        <Dialog open={showNewMessageDialog} onOpenChange={setShowNewMessageDialog}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Send New Message</DialogTitle>
              <DialogDescription>Select contacts or enter new phone numbers to send a message</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              {/* Existing Contacts Section */}
              <div>
                <label className="text-sm font-medium mb-2 block">Select Contacts</label>
                <div className="border rounded-md p-3 space-y-2">
                  {/* Search Contacts */}
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search contacts..."
                      value={searchContactQuery}
                      onChange={(e) => setSearchContactQuery(e.target.value)}
                      className="pl-10"
                      disabled={isSendingNewMessage}
                    />
                  </div>

                  {/* Contacts List */}
                  <div className="max-h-48 overflow-y-auto space-y-1">
                    {chats
                      .filter(
                        (chat) =>
                          chat.id.includes("@c.us") &&
                          (chat.name.toLowerCase().includes(searchContactQuery.toLowerCase()) ||
                            chat.phone?.toLowerCase().includes(searchContactQuery.toLowerCase())),
                      )
                      .map((chat) => (
                        <div
                          key={chat.id}
                          className="flex items-center space-x-2 p-2 hover:bg-accent/5 rounded cursor-pointer"
                          onClick={() => {
                            setSelectedContactsForMessage((prev) =>
                              prev.includes(chat.id) ? prev.filter((id) => id !== chat.id) : [...prev, chat.id],
                            );
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedContactsForMessage.includes(chat.id)}
                            onChange={() => {}}
                            className="w-4 h-4"
                            disabled={isSendingNewMessage}
                          />
                          <Avatar className="w-8 h-8">
                            {chat.profilePicUrl && <AvatarImage src={chat.profilePicUrl} alt={chat.name} />}
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {(chat.name || "U")
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{chat.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{chat.phone}</p>
                          </div>
                        </div>
                      ))}
                    {chats.filter(
                      (chat) =>
                        chat.id.includes("@c.us") &&
                        (chat.name.toLowerCase().includes(searchContactQuery.toLowerCase()) ||
                          chat.phone?.toLowerCase().includes(searchContactQuery.toLowerCase())),
                    ).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No contacts found</p>
                    )}
                  </div>

                  {selectedContactsForMessage.length > 0 && (
                    <div className="mt-2 pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        {selectedContactsForMessage.length} contact(s) selected
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Phone Numbers Section */}
              <div className="space-y-2">
                <label className="text-sm font-medium block">Phone Numbers</label>
                <p className="text-xs text-muted-foreground">Enter phone numbers in format: +92XXXXXXXXXX</p>
                <div className="space-y-2">
                  {phoneNumbers.map((phone, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder="+92XXXXXXXXXX"
                        value={phone}
                        onChange={(e) => {
                          const newPhoneNumbers = [...phoneNumbers];
                          newPhoneNumbers[index] = e.target.value;
                          setPhoneNumbers(newPhoneNumbers);
                        }}
                        disabled={isSendingNewMessage}
                        className="flex-1"
                      />
                      {phoneNumbers.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setPhoneNumbers(phoneNumbers.filter((_, i) => i !== index));
                          }}
                          disabled={isSendingNewMessage}
                          className="text-destructive hover:text-destructive"
                        >
                          🗑️
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPhoneNumbers([...phoneNumbers, ""])}
                    disabled={isSendingNewMessage}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Phone Number
                  </Button>
                </div>
              </div>

              {/* Message Input */}
              <div>
                <label className="text-sm font-medium mb-2 block">Message</label>
                <Textarea
                  placeholder="Type your message here..."
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  rows={4}
                  disabled={isSendingNewMessage}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowNewMessageDialog(false);
                    setPhoneNumbers([""]);
                    setNewMessageText("");
                    setSelectedContactsForMessage([]);
                    setSearchContactQuery("");
                    setMessageType("message");
                    setPollQuestion("");
                    setPollOptions(["", ""]);
                    setPollIntroText("");
                    setMediaUrl("");
                    setMediaFilename("");
                    setMediaMimetype("");
                  }}
                  disabled={isSendingNewMessage}
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    // Validate input based on message type
                    const validPhoneNumbers = phoneNumbers.filter((p) => p.trim());
                    if (selectedContactsForMessage.length === 0 && validPhoneNumbers.length === 0) {
                      toast({
                        title: "Error",
                        description: "Please select contacts or enter phone numbers",
                        variant: "destructive",
                      });
                      return;
                    }

                    // Validate based on message type
                    if (messageType === "message" && !newMessageText.trim()) {
                      toast({
                        title: "Error",
                        description: "Please enter a message",
                        variant: "destructive",
                      });
                      return;
                    }

                    if (messageType === "poll") {
                      if (!pollQuestion.trim()) {
                        toast({
                          title: "Error",
                          description: "Please enter a poll question",
                          variant: "destructive",
                        });
                        return;
                      }
                      const validOptions = pollOptions.filter((opt) => opt.trim());
                      if (validOptions.length < 2) {
                        toast({
                          title: "Error",
                          description: "Please provide at least 2 poll options",
                          variant: "destructive",
                        });
                        return;
                      }
                    }

                    if (messageType === "media") {
                      if (!mediaUrl.trim() || !mediaFilename.trim() || !mediaMimetype.trim()) {
                        toast({
                          title: "Error",
                          description: "Please fill in all media fields",
                          variant: "destructive",
                        });
                        return;
                      }
                    }

                    setIsSendingNewMessage(true);

                    try {
                      const user = JSON.parse(localStorage.getItem("user") || "{}");
                      const clientId = getClientIdByRole(user);
                      const storedApiKey = localStorage.getItem("apiKey");

                      // Collect all recipients (remove @c.us suffix for API)
                      const recipients: string[] = [...selectedContactsForMessage.map((id) => id.replace("@c.us", ""))];

                      // Add phone numbers from the array
                      const validPhoneNumbers = phoneNumbers
                        .map((num) => num.trim().replace(/[^\d+]/g, ""))
                        .filter((num) => num.length > 0);

                      recipients.push(...validPhoneNumbers);

                      // Remove duplicates
                      const uniqueRecipients = [...new Set(recipients)];

                      if (uniqueRecipients.length === 0) {
                        toast({
                          title: "Error",
                          description: "No valid recipients found",
                          variant: "destructive",
                        });
                        setIsSendingNewMessage(false);
                        return;
                      }

                      // Build payload based on message type
                      let payload: any = {
                        clientId,
                        to: uniqueRecipients.length === 1 ? uniqueRecipients[0] : uniqueRecipients,
                        type: messageType,
                      };

                      if (messageType === "message") {
                        payload.message = newMessageText.trim();
                      } else if (messageType === "poll") {
                        payload.question = pollQuestion.trim();
                        payload.options = pollOptions.filter((opt) => opt.trim());
                        if (pollIntroText.trim()) {
                          payload.introText = pollIntroText.trim();
                        }
                      } else if (messageType === "media") {
                        payload.attachment = mediaUrl.trim();
                        payload.filename = mediaFilename.trim();
                        payload.mimetype = mediaMimetype.trim();
                        if (newMessageText.trim()) {
                          payload.message = newMessageText.trim();
                        }
                      }

                      // Send message with apiKey in header
                      const response = await fetch(`${API_CONFIG.CHAT_BASE_URL}/send-message`, {
                        method: "POST",
                        headers: {
                          ...API_CONFIG.COMMON_HEADERS,
                          "Content-Type": "application/json",
                          "x-api-key": storedApiKey || "",
                        },
                        body: JSON.stringify(payload),
                      });

                      if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.error || "Failed to send message");
                      }

                      toast({
                        title: "Success",
                        description: `Message sent to ${uniqueRecipients.length} recipient(s)`,
                      });

                      // Close dialog and reset fields
                      setShowNewMessageDialog(false);
                      setPhoneNumbers([""]);
                      setNewMessageText("");
                      setSelectedContactsForMessage([]);
                      setSearchContactQuery("");
                      setMessageType("message");
                      setPollQuestion("");
                      setPollOptions(["", ""]);
                      setPollIntroText("");
                      setMediaUrl("");
                      setMediaFilename("");
                      setMediaMimetype("");

                      // Refresh chats to show new conversations
                      refetchChats();
                    } catch (error) {
                      console.error("Error sending message:", error);
                      toast({
                        title: "Error",
                        description:
                          error instanceof Error ? error.message : "Failed to send message. Please try again.",
                        variant: "destructive",
                      });
                    } finally {
                      setIsSendingNewMessage(false);
                    }
                  }}
                  disabled={isSendingNewMessage}
                >
                  {isSendingNewMessage ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send to{" "}
                      {(() => {
                        const validPhoneNumbers = phoneNumbers.filter((p) => p.trim()).length;
                        const count = selectedContactsForMessage.length + validPhoneNumbers;
                        return count;
                      })()}{" "}
                      recipient(s)
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};
