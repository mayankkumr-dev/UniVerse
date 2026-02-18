import { useState, useEffect } from "react";
import { X, MoreVertical, Send, Heart, ThumbsUp, Flame, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

interface StoryContent {
  id: string;
  user: {
    name: string;
    username: string;
    avatar: string;
  };
  media: {
    type: "image" | "video";
    url: string;
  };
  timestamp: string;
  link?: {
    text: string;
    url: string;
    icon?: string;
  };
}

interface StoryViewerProps {
  story: StoryContent;
  totalSegments: number;
  currentSegment: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function StoryViewer({
  story,
  totalSegments,
  currentSegment,
  onClose,
  onNext,
  onPrevious,
}: StoryViewerProps) {
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState("");
  const [isPaused, setPaused] = useState(false);

  const STORY_DURATION = 5000; // 5 seconds

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          onNext();
          return 0;
        }
        return prev + (100 / STORY_DURATION) * 50;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPaused, onNext]);

  const handleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const clickX = e.clientX;
    const screenWidth = window.innerWidth;

    if (clickX < screenWidth / 3) {
      onPrevious();
      setProgress(0);
    } else if (clickX > (screenWidth * 2) / 3) {
      onNext();
      setProgress(0);
    }
  };

  const handleReaction = (emoji: string) => {
    console.log("Reacted with:", emoji);
    // TODO: Send reaction to backend
  };

  const handleSendReply = () => {
    if (replyText.trim()) {
      console.log("Reply:", replyText);
      // TODO: Send reply to backend
      setReplyText("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Background Image/Video */}
      <div className="absolute inset-0">
        {story.media.type === "image" ? (
          <img
            src={story.media.url}
            alt="Story"
            className="w-full h-full object-cover"
          />
        ) : (
          <video
            src={story.media.url}
            className="w-full h-full object-cover"
            autoPlay
            muted
            loop
          />
        )}
      </div>

      {/* Top Gradient Overlay */}
      <div className="absolute inset-x-0 top-0 h-[15%] bg-gradient-to-b from-black/60 to-transparent" />

      {/* Bottom Gradient Overlay */}
      <div className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-black/60 to-transparent" />

      {/* Tap Zones for Navigation (Invisible) */}
      <div
        className="absolute inset-0"
        onClick={handleTap}
        onMouseDown={() => setPaused(true)}
        onMouseUp={() => setPaused(false)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      />

      {/* Progress Bars */}
      <div className="absolute top-0 left-0 right-0 flex gap-1 px-2 pt-2 z-10">
        {Array.from({ length: totalSegments }).map((_, index) => (
          <div
            key={index}
            className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-white transition-all duration-100 ease-linear"
              style={{
                width:
                  index < currentSegment
                    ? "100%"
                    : index === currentSegment
                    ? `${progress}%`
                    : "0%",
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-4 left-0 right-0 px-4 pt-3 z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8 border-2 border-white">
            <AvatarImage src={story.user.avatar} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-xs">
              {story.user.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-white text-sm font-semibold drop-shadow-lg">
              {story.user.name}
            </p>
            <p className="text-white/80 text-xs drop-shadow-lg">
              {story.timestamp}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 transition-all flex items-center justify-center backdrop-blur-sm"
          >
            <MoreVertical className="w-5 h-5 text-white" />
          </button>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 transition-all flex items-center justify-center backdrop-blur-sm"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Link Sticker (CTA) */}
      {story.link && (
        <div className="absolute bottom-32 left-0 right-0 px-4 z-10 flex justify-center">
          <a
            href={story.link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-white text-black px-6 py-3 rounded-full font-medium text-sm flex items-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-95"
          >
            {story.link.icon === "link" && <ExternalLink className="w-4 h-4" />}
            {story.link.text}
          </a>
        </div>
      )}

      {/* Bottom Interactive Elements */}
      <div className="absolute bottom-0 left-0 right-0 px-4 pb-8 z-10 safe-area-bottom">
        <div className="flex items-center gap-3">
          {/* Reply Input */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendReply()}
              placeholder={`Reply to ${story.user.name}...`}
              className="w-full bg-black/20 backdrop-blur-md border border-white/30 rounded-full px-4 py-3 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>

          {/* Send Button */}
          {replyText.trim() && (
            <button
              onClick={handleSendReply}
              className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg active:scale-95 transition-all"
            >
              <Send className="w-5 h-5" />
            </button>
          )}

          {/* Reactions */}
          {!replyText.trim() && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleReaction("🔥")}
                className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-xl hover:scale-110 active:scale-95 transition-all"
              >
                🔥
              </button>
              <button
                onClick={() => handleReaction("👏")}
                className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-xl hover:scale-110 active:scale-95 transition-all"
              >
                👏
              </button>
              <button
                onClick={() => handleReaction("❤️")}
                className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-xl hover:scale-110 active:scale-95 transition-all"
              >
                ❤️
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
