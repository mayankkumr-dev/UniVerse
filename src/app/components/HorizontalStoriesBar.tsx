import { Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

interface StoryUser {
  id: string;
  user: {
    name: string;
    username: string;
    avatar: string;
  };
  viewed: boolean;
  isOwn?: boolean;
}

interface HorizontalStoriesBarProps {
  stories: StoryUser[];
  onStoryClick: (storyId: string) => void;
  onCreateStory?: () => void;
}

export function HorizontalStoriesBar({ 
  stories, 
  onStoryClick,
  onCreateStory 
}: HorizontalStoriesBarProps) {
  return (
    <div className="w-full bg-background border-b border-border">
      {/* scrollable row */}
      <div 
        className="overflow-x-auto py-4 px-4 md:px-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        <div className="flex gap-4 md:gap-6">
          {/* your story - always first */}
          <button
            onClick={onCreateStory}
            className="flex flex-col items-center gap-2 flex-shrink-0 group"
          >
            <div className="relative">
              <Avatar className="w-16 h-16 border-2 border-border">
                <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200" />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                  You
                </AvatarFallback>
              </Avatar>
              
              {/* + icon */}
              <div className="absolute bottom-0 right-0 w-5 h-5 bg-primary rounded-full border-2 border-background flex items-center justify-center">
                <Plus className="w-3 h-3 text-primary-foreground" />
              </div>
            </div>
            
            <span className="text-xs font-medium text-foreground max-w-[64px] truncate">
              Your Story
            </span>
          </button>

          {/* Other Users' Stories with Gradient Rings */}
          {stories.map((story) => (
            <button
              key={story.id}
              onClick={() => onStoryClick(story.id)}
              className="flex flex-col items-center gap-2 flex-shrink-0 group"
            >
              <div className="relative">
                {/* Gradient Ring for Unseen Stories */}
                {!story.viewed && (
                  <div className="absolute inset-0 rounded-full p-0.5 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500">
                    <div className="w-full h-full rounded-full bg-background" />
                  </div>
                )}
                
                {/* Avatar */}
                <Avatar 
                  className={`w-16 h-16 ${
                    story.viewed 
                      ? 'border-2 border-border' 
                      : 'relative z-10 border-2 border-background'
                  } group-hover:scale-105 transition-transform`}
                >
                  <AvatarImage src={story.user.avatar} />
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white">
                    {story.user.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
              
              <span className="text-xs font-medium text-foreground max-w-[64px] truncate">
                {story.user.username}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}