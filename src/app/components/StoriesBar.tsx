import { Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

interface Story {
  id: string;
  user: {
    name: string;
    username: string;
    avatar: string;
  };
  type: "own" | "official" | "student";
  viewed: boolean;
  isUrgent?: boolean;
  thumbnail: string;
}

interface StoriesBarProps {
  stories: Story[];
  onStoryClick: (storyId: string) => void;
  onAddStory: () => void;
}

// horizontal scrollable story avatars with gradient rings
export function StoriesBar({ stories, onStoryClick, onAddStory }: StoriesBarProps) {
  return (
    <div className="glass-card border-b border-border/50">
      <div className="overflow-x-auto scrollbar-hide px-4 py-4">
        <div className="flex gap-4 min-w-max">
          {/* Add Story - User's Own */}
          <button
            onClick={onAddStory}
            className="flex flex-col items-center gap-2 flex-shrink-0"
          >
            <div className="relative">
              <div className="w-[62px] h-[62px] rounded-full p-[2px] bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-800 dark:to-purple-800">
                <div className="w-full h-full rounded-full bg-background p-[2px]">
                  <Avatar className="w-full h-full">
                    <AvatarImage src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400" />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white">
                      You
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              {/* Plus Badge */}
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-blue-600 border-2 border-background flex items-center justify-center shadow-sm">
                <Plus className="w-3 h-3 text-white" />
              </div>
            </div>
            <span className="text-[10px] text-muted-foreground font-medium max-w-[62px] truncate">
              Your Story
            </span>
          </button>

          {/* Existing Stories */}
          {stories.map((story) => (
            <button
              key={story.id}
              onClick={() => onStoryClick(story.id)}
              className="flex flex-col items-center gap-2 flex-shrink-0"
            >
              <div className="relative">
                <div
                  className={`w-[62px] h-[62px] rounded-full p-[2px] ${
                    story.viewed
                      ? "bg-slate-200 dark:bg-slate-700"
                      : story.type === "official"
                      ? "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500"
                      : "bg-gradient-to-br from-blue-600 via-purple-500 to-pink-500"
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-background p-[2px]">
                    <Avatar className="w-full h-full">
                      <AvatarImage src={story.user.avatar} />
                      <AvatarFallback className={`text-white text-xs font-bold ${
                        story.type === "official"
                          ? "bg-gradient-to-br from-amber-500 to-orange-600"
                          : "bg-gradient-to-br from-blue-500 to-purple-500"
                      }`}>
                        {story.user.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>

                {/* Urgent Indicator - Pulsing Red Dot */}
                {story.isUrgent && !story.viewed && (
                  <div className="absolute -bottom-0.5 -right-0.5">
                    <div className="relative w-3 h-3">
                      <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75" />
                      <div className="relative w-3 h-3 bg-red-500 rounded-full border-2 border-background" />
                    </div>
                  </div>
                )}
              </div>

              <span
                className={`text-[10px] max-w-[62px] truncate ${
                  story.type === "official"
                    ? "font-semibold text-foreground"
                    : "font-medium text-muted-foreground"
                }`}
              >
                {story.user.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}