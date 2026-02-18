import { useState } from "react";
import { Zap, Shield, TrendingUp } from "lucide-react";
import { PostCard } from "./PostCard";
import { EventCard } from "./EventCard";
import { CreatePost } from "./CreatePost";

interface DualFeedProps {
  campusBuzzPosts: any[];
  officialPosts: any[];
  events: any[];
}

export function DualFeed({ campusBuzzPosts, officialPosts, events }: DualFeedProps) {
  const [activeTab, setActiveTab] = useState<"buzz" | "official">("buzz");

  return (
    <div className="space-y-4">
      {/* Tabbed Feed Toggle */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border px-4 md:px-0">
        <div className="flex gap-1 p-1 bg-sidebar-accent rounded-xl max-w-md mx-auto md:mx-0">
          <button
            onClick={() => setActiveTab("buzz")}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm md:text-base ${
              activeTab === "buzz"
                ? "bg-gradient-to-r from-primary to-secondary text-white shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Zap className="w-4 h-4 md:w-5 md:h-5" />
            Campus Buzz
          </button>
          <button
            onClick={() => setActiveTab("official")}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm md:text-base ${
              activeTab === "official"
                ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-black shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Shield className="w-4 h-4 md:w-5 md:h-5" />
            Official
          </button>
        </div>
      </div>

      {/* Campus Buzz Feed */}
      {activeTab === "buzz" && (
        <div className="space-y-4 md:space-y-6">
          {/* What's on your mind */}
          <div className="hidden md:block">
            <CreatePost />
          </div>

          {/* Info Banner */}
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground mb-1">Campus Buzz - The Fun Stuff</h4>
              <p className="text-sm text-muted-foreground">
                Student posts, memes, confessions, polls, and casual discussions
              </p>
            </div>
          </div>

          {/* Posts */}
          <div className="space-y-4">
            {campusBuzzPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {/* Load More */}
          <div className="flex justify-center py-4">
            <button className="px-6 py-3 rounded-xl border border-border text-muted-foreground hover:border-primary hover:text-primary transition-all">
              Load More Posts
            </button>
          </div>
        </div>
      )}

      {/* Official Feed */}
      {activeTab === "official" && (
        <div className="space-y-4 md:space-y-6">
          {/* Info Banner */}
          <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-start gap-3">
            <Shield className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground mb-1">Official - Important Updates</h4>
              <p className="text-sm text-muted-foreground">
                Verified posts from Societies, Placement Cells, and Class Representatives
              </p>
            </div>
          </div>

          {/* Official Posts with Gold Border */}
          <div className="space-y-4">
            {events.map((event) => (
              <div key={event.id} className="relative">
                {/* Gold indicator */}
                <div className="absolute -left-2 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500 to-orange-500 rounded-full" />
                <EventCard event={event} />
              </div>
            ))}
            
            {officialPosts.map((post) => (
              <div key={post.id} className="relative">
                {/* Gold indicator */}
                <div className="absolute -left-2 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500 to-orange-500 rounded-full" />
                <PostCard post={post} />
              </div>
            ))}
          </div>

          {officialPosts.length === 0 && events.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Shield className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No official announcements at the moment</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
