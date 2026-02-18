import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { StoryViewer } from "./StoryViewer";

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

interface DesktopStoryModalProps {
  story: StoryContent;
  totalSegments: number;
  currentSegment: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onNextUser: () => void;
  onPreviousUser: () => void;
  hasNextUser: boolean;
  hasPreviousUser: boolean;
}

export function DesktopStoryModal({
  story,
  totalSegments,
  currentSegment,
  onClose,
  onNext,
  onPrevious,
  onNextUser,
  onPreviousUser,
  hasNextUser,
  hasPreviousUser,
}: DesktopStoryModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Black Overlay Background - 85% opacity */}
      <div
        className="absolute inset-0 bg-black/85 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Desktop Navigation Controls */}
      
      {/* Close Button - Top Right Corner */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition-all group"
        aria-label="Close story"
      >
        <X className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      </button>

      {/* Previous User Arrow - Left Side */}
      {hasPreviousUser && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPreviousUser();
          }}
          className="absolute left-8 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition-all group"
          aria-label="Previous user's story"
        >
          <ChevronLeft className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
        </button>
      )}

      {/* Next User Arrow - Right Side */}
      {hasNextUser && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNextUser();
          }}
          className="absolute right-8 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition-all group"
          aria-label="Next user's story"
        >
          <ChevronRight className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
        </button>
      )}

      {/* Mobile Container - Simulating Phone Screen */}
      <div
        className="relative z-40 bg-black rounded-[24px] overflow-hidden shadow-2xl"
        style={{
          width: "393px",
          height: "852px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Exact Mobile Story Viewer Inside */}
        <StoryViewer
          story={story}
          totalSegments={totalSegments}
          currentSegment={currentSegment}
          onClose={onClose}
          onNext={onNext}
          onPrevious={onPrevious}
        />
      </div>

      {/* Keyboard Navigation Hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-6 text-white/60 text-sm">
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-white/10 rounded text-xs">←</kbd>
          <span>Previous</span>
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-white/10 rounded text-xs">→</kbd>
          <span>Next</span>
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-white/10 rounded text-xs">Esc</kbd>
          <span>Close</span>
        </div>
      </div>
    </div>
  );
}
