import { ArrowLeft, Edit3 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState } from "react";
import { useUnreadMessages } from "./UnreadMessagesProvider";

interface MessageThread {
  id: string;
  user: {
    name: string;
    avatar: string;
  };
  lastMessage: string;
  time: string;
  unread: boolean;
}

const mockThreads: MessageThread[] = [
  {
    id: "1",
    user: {
      name: "Sarah Chen",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
    },
    lastMessage: "Hey! Did you finish the CS project?",
    time: "2m",
    unread: true,
  },
  {
    id: "2",
    user: {
      name: "Alex Kumar",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
    },
    lastMessage: "Thanks for the collaboration! Let's catch up soon",
    time: "15m",
    unread: true,
  },
  {
    id: "3",
    user: {
      name: "Emma Johnson",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200",
    },
    lastMessage: "The placement drive was amazing!",
    time: "1h",
    unread: false,
  },
  {
    id: "4",
    user: {
      name: "Michael Park",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
    },
    lastMessage: "Can you share the hackathon details?",
    time: "3h",
    unread: false,
  },
  {
    id: "5",
    user: {
      name: "Priya Sharma",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
    },
    lastMessage: "Perfect! See you at the tech society event",
    time: "5h",
    unread: false,
  },
  {
    id: "6",
    user: {
      name: "David Lee",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200",
    },
    lastMessage: "Got the internship! Thanks for your help 🎉",
    time: "1d",
    unread: false,
  },
  {
    id: "7",
    user: {
      name: "Olivia Martinez",
      avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200",
    },
    lastMessage: "The coding society meetup is tomorrow at 5 PM",
    time: "1d",
    unread: false,
  },
  {
    id: "8",
    user: {
      name: "James Wilson",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200",
    },
    lastMessage: "Could you review my project proposal?",
    time: "2d",
    unread: false,
  },
];

interface MessagesScreenProps {
  onBack?: () => void;
  onChatClick?: (user: { name: string; avatar: string; isOnline?: boolean }, threadId: string) => void;
}

export function MessagesScreen({ onBack, onChatClick }: MessagesScreenProps) {
  const [threads, setThreads] = useState(mockThreads);
  const { unreadBySender } = useUnreadMessages();

  const handleThreadClick = (thread: MessageThread) => {
    // Mark as read locally
    setThreads((prev) =>
      prev.map((t) => (t.id === thread.id ? { ...t, unread: false } : t))
    );
    onChatClick?.(
      {
        name: thread.user.name,
        avatar: thread.user.avatar,
        isOnline: thread.id === "1" || thread.id === "2",
      },
      thread.id
    );
  };
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white dark:bg-background/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-border">
        <div className="flex items-center justify-between px-4 py-4">
          {/* Left - Back button (mobile only) */}
          <button
            onClick={onBack}
            className="md:hidden p-2 -ml-2 hover:bg-accent rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>

          {/* Title */}
          <h1 className="text-xl font-bold text-foreground flex-1 md:flex-none">
            Messages
          </h1>

          {/* Right - New Chat button */}
          <button className="p-2 hover:bg-accent rounded-lg transition-colors">
            <Edit3 className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </header>

      {/* Message Threads List */}
      <div className="pb-20 md:pb-6">
        {threads.map((thread) => (
          <button
            key={thread.id}
            onClick={() => handleThreadClick(thread)}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent active:bg-accent/80 transition-colors border-b border-[#E2E8F0] dark:border-border/50"
          >
            {/* User Avatar with Online Indicator */}
            <div className="relative flex-shrink-0">
              <Avatar className="w-12 h-12">
                <AvatarImage src={thread.user.avatar} alt={thread.user.name} />
                <AvatarFallback className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
                  {thread.user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              {/* Green dot — online status (mock: first 2 users online) */}
              {(thread.id === "1" || thread.id === "2") && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-background rounded-full" />
              )}
            </div>

            {/* Message Content */}
            <div className="flex-1 min-w-0 text-left">
              {/* Name and Time */}
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <h3 className="font-bold text-foreground text-sm truncate">
                  {thread.user.name}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 flex-shrink-0">
                  {thread.time}
                </span>
              </div>

              {/* Last Message */}
              <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
                {thread.lastMessage}
              </p>
            </div>


          </button>
        ))}
      </div>
    </div>
  );
}