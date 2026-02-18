import { ArrowLeft, Send, Smile, Image, Mic, MoreVertical, X, Loader2, Download } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState, useRef, useEffect, useCallback } from "react";
import { NativeEmojiPicker } from "./NativeEmojiPicker";
import { useUnreadMessages } from "./UnreadMessagesProvider";
import { useAuth } from "./AuthProvider";
import { supabase } from "../../lib/supabase";

interface Message {
  id: string;
  text?: string;
  imageUrl?: string;
  timestamp: string;
  isSent: boolean;
  status?: "sent" | "delivered" | "read";
}

interface ChatScreenProps {
  user: {
    name: string;
    avatar: string;
    isOnline?: boolean;
  };
  chatId?: string;
  // supabase user ID of chat partner
  senderId?: string;
  onBack: () => void;
}

// convert db row to our Message type
function dbRowToMessage(
  row: { id: string; sender_id: string; content: string | null; image_url: string | null; is_read: boolean; created_at: string },
  currentUserId: string,
): Message {
  return {
    id: row.id,
    text: row.content || undefined,
    imageUrl: row.image_url || undefined,
    timestamp: new Date(row.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    isSent: row.sender_id === currentUserId,
    status: row.sender_id === currentUserId ? (row.is_read ? "read" : "delivered") : undefined,
  };
}

export function ChatScreen({ user, chatId, senderId, onBack }: ChatScreenProps) {
  const { user: authUser } = useAuth();
  const currentUserId = authUser?.id;

  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { markConversationRead } = useUnreadMessages();
  const closeEmojiPicker = useCallback(() => setShowEmojiPicker(false), []);

  // fetch messages
  useEffect(() => {
    if (!senderId || !currentUserId) return;

    let cancelled = false;
    setLoadingMessages(true);

    (async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .or(
          `and(sender_id.eq.${currentUserId},receiver_id.eq.${senderId}),and(sender_id.eq.${senderId},receiver_id.eq.${currentUserId})`,
        )
        .order("created_at", { ascending: true });

      if (!cancelled && data) {
        setMessages(data.map((r: any) => dbRowToMessage(r, currentUserId)));
      }
      if (!cancelled) setLoadingMessages(false);
    })();

    return () => { cancelled = true; };
  }, [senderId, currentUserId]);

  // realtime subscription
  useEffect(() => {
    if (!senderId || !currentUserId) return;

    const channel = supabase
      .channel(`chat-${[currentUserId, senderId].sort().join("-")}`)
      .on(
        "postgres_changes" as any,
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload: any) => {
          const row = payload.new;
          // Only add if it belongs to this conversation
          const isOurs =
            (row.sender_id === currentUserId && row.receiver_id === senderId) ||
            (row.sender_id === senderId && row.receiver_id === currentUserId);
          if (isOurs) {
            setMessages((prev) => {
              if (prev.some((m) => m.id === row.id)) return prev;
              return [...prev, dbRowToMessage(row, currentUserId)];
            });
          }
        },
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [senderId, currentUserId]);

  // Mark messages as read on mount — updates both DB and global badge
  useEffect(() => {
    if (senderId) {
      markConversationRead(senderId);
    } else if (chatId) {
      supabase
        .from("messages")
        .update({ is_read: true })
        .eq("chat_id", chatId)
        .then(() => {});
    }
  }, [chatId, senderId, markConversationRead]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageText.trim() && !previewImage) return;

    const text = messageText.trim() || undefined;
    const imgUrl = previewImage || undefined;

    // Optimistic local message
    const tempId = `temp-${Date.now()}`;
    const optimistic: Message = {
      id: tempId,
      text,
      imageUrl: imgUrl,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isSent: true,
      status: "sent",
    };
    setMessages((prev) => [...prev, optimistic]);
    setMessageText("");
    setPreviewImage(null);

    // Persist to Supabase if we have a real partner ID
    if (senderId && currentUserId) {
      const { data, error } = await supabase.from("messages").insert({
        sender_id: currentUserId,
        receiver_id: senderId,
        content: text || null,
        image_url: imgUrl || null,
      }).select().single();

      if (data) {
        // Replace optimistic message with real DB row
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? dbRowToMessage(data, currentUserId) : m)),
        );
      } else if (error) {
        console.error("Failed to send message:", error.message);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setMessageText((prev) => prev + emoji);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}.${ext}`;
      const { data, error } = await supabase.storage
        .from("chat-images")
        .upload(fileName, file, { upsert: true });

      if (error) {
        const localUrl = URL.createObjectURL(file);
        setPreviewImage(localUrl);
      } else {
        const { data: urlData } = supabase.storage
          .from("chat-images")
          .getPublicUrl(data.path);
        setPreviewImage(urlData.publicUrl);
      }
    } catch {
      const localUrl = URL.createObjectURL(file);
      setPreviewImage(localUrl);
    } finally {
      setImageUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col md:relative md:min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white dark:bg-background/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-border">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left - Back + Avatar + Name */}
          <div className="flex items-center gap-3 flex-1">
            <button
              onClick={onBack}
              className="p-2 -ml-2 hover:bg-accent rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>

            {/* Avatar with green dot */}
            <div className="relative">
              <Avatar className="w-10 h-10">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              {user.isOnline && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-background rounded-full" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-foreground text-base truncate">
                {user.name}
              </h2>
              {user.isOnline && (
                <p className="text-xs text-green-600 dark:text-green-500">
                  Active now
                </p>
              )}
            </div>
          </div>

          {/* Right - More Options */}
          <button className="p-2 hover:bg-accent rounded-lg transition-colors">
            <MoreVertical className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-950/20">
        {/* Loading spinner */}
        {loadingMessages && (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
        )}

        {/* Date Separator */}
        {!loadingMessages && messages.length > 0 && (
          <div className="flex justify-center">
            <span className="text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-background/80 px-3 py-1 rounded-full">
              Today
            </span>
          </div>
        )}

        {!loadingMessages && messages.length === 0 && (
          <div className="flex justify-center py-12">
            <p className="text-sm text-muted-foreground">No messages yet. Say hi!</p>
          </div>
        )}

        {/* Messages */}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isSent ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] md:max-w-[60%] ${
                message.isSent
                  ? "bg-indigo-600 text-white rounded-2xl rounded-br-sm"
                  : "bg-white dark:bg-background text-foreground rounded-2xl rounded-bl-sm shadow-sm"
              } px-4 py-2.5`}
            >
              {message.imageUrl && (
                <button
                  type="button"
                  onClick={() => setLightboxUrl(message.imageUrl!)}
                  className="block focus:outline-none"
                >
                  <img
                    src={message.imageUrl}
                    alt="Shared"
                    className="rounded-xl max-w-[200px] w-full mb-2 cursor-pointer hover:opacity-90 transition-opacity"
                  />
                </button>
              )}
              {message.text && (
                <p className="text-sm leading-relaxed break-words">
                  {message.text}
                </p>
              )}
              <div
                className={`flex items-center gap-1 mt-1 ${
                  message.isSent
                    ? "justify-end text-indigo-100"
                    : "justify-start text-slate-500 dark:text-slate-400"
                }`}
              >
                <span className="text-[10px]">{message.timestamp}</span>
                {message.isSent && message.status === "read" && (
                  <svg
                    className="w-3 h-3"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview */}
      {previewImage && (
        <div className="px-4 py-2 bg-white dark:bg-background border-t border-[#E2E8F0] dark:border-border">
          <div className="relative inline-block">
            <img src={previewImage} alt="Preview" className="w-20 h-20 object-cover rounded-xl" />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="sticky bottom-0 bg-white dark:bg-background border-t border-[#E2E8F0] dark:border-border p-3 pb-safe">
        {/* Emoji Picker */}
        <NativeEmojiPicker
          open={showEmojiPicker}
          onClose={closeEmojiPicker}
          onEmojiClick={handleEmojiClick}
          className="absolute bottom-full left-0 right-0 z-50 p-2"
        />

        <div className="flex items-end gap-2">
          {/* Emoji Button */}
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className={`p-2.5 rounded-lg transition-colors flex-shrink-0 ${
              showEmojiPicker
                ? "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600"
                : "hover:bg-accent text-slate-600 dark:text-slate-400"
            }`}
          >
            <Smile className="w-5 h-5" />
          </button>

          {/* Image Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={imageUploading}
            className="p-2.5 hover:bg-accent rounded-lg transition-colors flex-shrink-0 disabled:opacity-50"
          >
            {imageUploading ? (
              <Loader2 className="w-5 h-5 text-slate-600 dark:text-slate-400 animate-spin" />
            ) : (
              <Image className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageSelect}
          />

          {/* Message Input */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Message..."
              className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900/50 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-background rounded-full text-sm outline-none transition-all"
            />
          </div>

          {/* Send Button / Voice Button */}
          {messageText.trim() || previewImage ? (
            <button
              onClick={handleSendMessage}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-full transition-colors flex-shrink-0"
            >
              <Send className="w-5 h-5 text-white" />
            </button>
          ) : (
            <button className="p-2.5 hover:bg-accent rounded-lg transition-colors flex-shrink-0">
              <Mic className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90"
          onClick={() => setLightboxUrl(null)}
        >
          {/* Top bar */}
          <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 z-10">
            <button
              onClick={() => setLightboxUrl(null)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <a
              href={lightboxUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <Download className="w-6 h-6" />
            </a>
          </div>

          {/* Image */}
          <img
            src={lightboxUrl}
            alt="Full size"
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
