import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Story } from './Stories';
import { useEffect, useState } from 'react';

type StoryViewerProps = {
  stories: Story[];
  currentStoryIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
};

export function StoryViewer({ stories, currentStoryIndex, onClose, onNext, onPrevious }: StoryViewerProps) {
  const [progress, setProgress] = useState(0);
  const story = stories[currentStoryIndex];

  useEffect(() => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          onNext();
          return 0;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentStoryIndex, onNext]);

  if (!story) return null;

  const timeAgo = (timestamp: string) => {
    const hours = Math.floor((Date.now() - new Date(timestamp).getTime()) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours === 1) return '1h ago';
    return `${hours}h ago`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Progress Bars */}
      <div className="absolute top-0 left-0 right-0 flex gap-1 p-2">
        {stories.map((_, index) => (
          <div key={index} className="flex-1 h-1 bg-gray-600 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white transition-all duration-100"
              style={{ 
                width: index < currentStoryIndex ? '100%' : index === currentStoryIndex ? `${progress}%` : '0%'
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-4 left-0 right-0 flex items-center justify-between px-4 pt-4 z-10">
        <div className="flex items-center gap-3">
          <img 
            src={story.user.avatar} 
            alt={story.user.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-white"
          />
          <div>
            <p className="text-white text-sm">{story.user.name}</p>
            <p className="text-gray-300 text-xs">{timeAgo(story.timestamp)}</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-white/20 rounded-full transition-colors"
        >
          <X className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Story Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <img 
          src={story.image} 
          alt="Story"
          className="max-w-full max-h-full object-contain"
        />
      </div>

      {/* Navigation */}
      {currentStoryIndex > 0 && (
        <button 
          onClick={onPrevious}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/20 rounded-full transition-colors"
        >
          <ChevronLeft className="w-8 h-8 text-white" />
        </button>
      )}
      {currentStoryIndex < stories.length - 1 && (
        <button 
          onClick={onNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/20 rounded-full transition-colors"
        >
          <ChevronRight className="w-8 h-8 text-white" />
        </button>
      )}

      {/* Click Areas for Navigation */}
      <div className="absolute inset-0 flex">
        <div className="flex-1" onClick={onPrevious} />
        <div className="flex-1" onClick={onNext} />
      </div>
    </div>
  );
}
