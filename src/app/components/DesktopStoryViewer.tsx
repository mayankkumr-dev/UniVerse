import { useState, useEffect, useRef } from "react";
import { 
  X, 
  MoreHorizontal, 
  Pause, 
  Play, 
  Volume2, 
  VolumeX, 
  Heart, 
  Send,
  ChevronRight
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

interface Story {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string;
  imageUrl: string;
  caption?: string;
  timestamp: string;
  hasGradientRing?: boolean;
}

interface DesktopStoryViewerProps {
  stories: Story[];
  initialStoryIndex?: number;
  onClose: () => void;
}

export function DesktopStoryViewer({ 
  stories, 
  initialStoryIndex = 0, 
  onClose 
}: DesktopStoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialStoryIndex);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [progress, setProgress] = useState(0);
  const progressInterval = useRef<NodeJS.Timeout>();

  const currentStory = stories[currentIndex];
  const upNextStories = stories.slice(currentIndex + 1, currentIndex + 3);

  // auto-advance progress bar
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
          handleNext();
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
  }, [currentIndex, isPaused]);

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setProgress(0);
    }
  };

  const handleReply = () => {
    if (replyText.trim()) {
      console.log(`Reply to ${currentStory.username}: ${replyText}`);
      setReplyText("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleReply();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F0F0F] flex items-center justify-center">
      {/* Global Close Button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-50 text-white hover:text-white/70 transition-colors"
      >
        <X className="w-8 h-8" />
      </button>

      {/* Main Content Container */}
      <div className="flex items-center justify-center gap-8">
        {/* Active Story Container (Center Stage) */}
        <div 
          className="relative bg-black rounded-[20px] overflow-hidden shadow-2xl"
          style={{ width: '430px', height: '800px' }}
        >
          {/* Progress Bars */}
          <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-2">
            {stories.map((_, index) => (
              <div
                key={index}
                className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-white rounded-full transition-all duration-100"
                  style={{
                    width: index === currentIndex 
                      ? `${progress}%` 
                      : index < currentIndex 
                        ? '100%' 
                        : '0%'
                  }}
                />
              </div>
            ))}
          </div>

          {/* User Info Header */}
          <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/60 to-transparent pt-10 px-4 pb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="w-8 h-8 border-2 border-white">
                  <AvatarImage src={currentStory.avatarUrl} />
                  <AvatarFallback className="text-xs">
                    {currentStory.username.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex items-center gap-2 text-white">
                  <span className="font-semibold text-sm">{currentStory.username}</span>
                  <span className="text-xs text-white/80">{currentStory.timestamp}</span>
                </div>
              </div>

              <button className="text-white hover:text-white/70 transition-colors">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Story Image */}
          <img
            src={currentStory.imageUrl}
            alt={currentStory.username}
            className="w-full h-full object-cover"
          />

          {/* Caption Overlay */}
          {currentStory.caption && (
            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
              <p className="text-white text-2xl md:text-3xl font-bold text-center px-8 drop-shadow-2xl">
                {currentStory.caption}
              </p>
            </div>
          )}

          {/* Reply Bar (Bottom) */}
          <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/60 to-transparent pt-8 px-4 pb-6">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Reply..."
                className="flex-1 px-5 py-3 bg-transparent border border-white/40 rounded-full text-white placeholder:text-white/60 focus:outline-none focus:border-white/70 transition-all text-sm"
              />
              <button 
                onClick={handleReply}
                className="text-white hover:text-white/70 transition-colors"
              >
                <Heart className="w-6 h-6" />
              </button>
              <button 
                onClick={handleReply}
                className="text-white hover:text-white/70 transition-colors"
              >
                <Send className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Navigation Areas (Click left/right) */}
          <div className="absolute inset-0 z-10 flex">
            <div 
              className="flex-1 cursor-pointer"
              onClick={handlePrevious}
            />
            <div 
              className="flex-1 cursor-pointer"
              onClick={handleNext}
            />
          </div>
        </div>

        {/* Navigation Arrow & Up Next Queue */}
        {upNextStories.length > 0 && (
          <div className="flex items-center gap-6">
            {/* Navigation Chevron */}
            <button
              onClick={handleNext}
              className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center text-white transition-all"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Up Next Queue */}
            <div className="flex flex-col gap-6">
              {upNextStories.map((story, index) => (
                <button
                  key={story.id}
                  onClick={() => setCurrentIndex(currentIndex + index + 1)}
                  className="relative rounded-[20px] overflow-hidden group transition-all hover:scale-105"
                  style={{ 
                    width: '258px', // 60% of 430px
                    height: '480px' // 60% of 800px
                  }}
                >
                  {/* Story Background Image */}
                  <img
                    src={story.imageUrl}
                    alt={story.username}
                    className="w-full h-full object-cover"
                  />

                  {/* Heavy Dark Overlay (50-60% opacity) */}
                  <div className="absolute inset-0 bg-black/60 group-hover:bg-black/50 transition-all" />

                  {/* Centered Profile Avatar with Gradient Ring */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    {/* Gradient Ring Container */}
                    <div className="relative">
                      <div className="p-1 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600">
                        <Avatar className="w-16 h-16 border-4 border-[#0F0F0F]">
                          <AvatarImage src={story.avatarUrl} />
                          <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-lg">
                            {story.username.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </div>

                    {/* Username Below Avatar */}
                    <p className="text-white font-semibold text-sm mt-3 drop-shadow-lg">
                      {story.username}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}