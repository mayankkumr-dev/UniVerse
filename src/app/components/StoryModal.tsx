import { useState, useEffect, useRef } from "react";
import { X, Heart, Send, ChevronLeft, ChevronRight } from "lucide-react";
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
  caption?: string;
}

interface StoryModalProps {
  story: StoryContent;
  totalSegments: number;
  currentSegment: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
  hasNext?: boolean;
  hasPrevious?: boolean;
}

export function StoryModal({
  story,
  totalSegments,
  currentSegment,
  onClose,
  onNext,
  onPrevious,
  hasNext = true,
  hasPrevious = true,
}: StoryModalProps) {
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState("");
  const progressInterval = useRef<NodeJS.Timeout>();

  // Progress bar animation
  useEffect(() => {
    if (isPaused) {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
      return;
    }

    setProgress(0);
    const duration = 5000; // 5 seconds per story
    const intervalTime = 50;
    const increment = (intervalTime / duration) * 100;

    progressInterval.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          onNext();
          return 0;
        }
        return prev + increment;
      });
    }, intervalTime);

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [currentSegment, isPaused]);

  const handleReply = () => {
    if (replyText.trim()) {
      console.log(`Reply to ${story.user.username}: ${replyText}`);
      setReplyText("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleReply();
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight" && hasNext) {
        onNext();
      } else if (e.key === "ArrowLeft" && hasPrevious) {
        onPrevious();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasNext, hasPrevious]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Pure Black Backdrop - 90% Opacity */}
      <div 
        className="absolute inset-0 bg-black/90"
        onClick={onClose}
      />

      {/* Global Close Button - Top Right */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-50 text-white hover:text-white/70 transition-colors"
      >
        <X className="w-8 h-8" />
      </button>

      {/* Desktop Navigation Arrows - Outside Container */}
      <div className="absolute inset-0 flex items-center justify-between px-8 md:px-20 pointer-events-none z-40">
        {/* Left Arrow */}
        {hasPrevious && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrevious();
            }}
            className="pointer-events-auto text-white hover:text-white/70 transition-colors hidden md:block"
          >
            <ChevronLeft className="w-12 h-12" />
          </button>
        )}

        <div className="flex-1" />

        {/* Right Arrow */}
        {hasNext && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="pointer-events-auto text-white hover:text-white/70 transition-colors hidden md:block"
          >
            <ChevronRight className="w-12 h-12" />
          </button>
        )}
      </div>

      {/* Story Container - 9:16 Aspect Ratio "Phone" View */}
      <div
        className="relative z-40 bg-black overflow-hidden shadow-2xl"
        style={{
          width: "450px",
          height: "800px",
          borderRadius: "24px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress Bars - Segmented */}
        <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-3">
          {Array.from({ length: totalSegments }).map((_, index) => (
            <div
              key={index}
              className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-white rounded-full transition-all duration-100"
                style={{
                  width:
                    index === currentSegment
                      ? `${progress}%`
                      : index < currentSegment
                      ? "100%"
                      : "0%",
                }}
              />
            </div>
          ))}
        </div>

        {/* Header - User Info */}
        <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/60 to-transparent pt-12 px-4 pb-8">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8 border-2 border-white">
              <AvatarImage src={story.user.avatar} />
              <AvatarFallback className="text-xs">
                {story.user.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold text-sm">
                {story.user.username}
              </span>
              <span className="text-white/80 text-xs">{story.timestamp}</span>
            </div>
          </div>
        </div>

        {/* Media Content - Full Bleed */}
        {story.media.type === "image" ? (
          <img
            src={story.media.url}
            alt={story.user.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <video
            src={story.media.url}
            className="w-full h-full object-cover"
            autoPlay
            loop
            muted
          />
        )}

        {/* Caption Overlay */}
        {story.caption && (
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            <p className="text-white text-2xl md:text-3xl font-bold text-center px-8 drop-shadow-2xl">
              {story.caption}
            </p>
          </div>
        )}

        {/* Footer - Reply Field */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/60 to-transparent pt-8 px-4 pb-6">
          <div className="flex items-center gap-3">
            {/* Floating Pill-Shaped Input */}
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Send message..."
              className="flex-1 px-5 py-3 bg-transparent border border-white rounded-full text-white placeholder:text-white/60 focus:outline-none focus:border-white/80 transition-all text-sm"
            />

            {/* Heart Icon */}
            <button
              onClick={handleReply}
              className="text-white hover:text-white/70 transition-colors"
            >
              <Heart className="w-6 h-6" />
            </button>

            {/* Share Icon */}
            <button
              onClick={handleReply}
              className="text-white hover:text-white/70 transition-colors"
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Click Areas for Navigation - Mobile */}
        <div className="absolute inset-0 z-10 flex md:hidden">
          <div
            className="flex-1 cursor-pointer"
            onClick={hasPrevious ? onPrevious : undefined}
          />
          <div
            className="flex-1 cursor-pointer"
            onClick={hasNext ? onNext : undefined}
          />
        </div>
      </div>
    </div>
  );
}
