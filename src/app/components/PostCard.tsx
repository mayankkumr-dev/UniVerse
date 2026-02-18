import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState } from "react";

interface Post {
  id: string;
  author: {
    name: string;
    username: string;
    avatar?: string;
    college: string;
  };
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  image?: string;
  tags?: string[];
}

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden transition-all hover:shadow-[var(--shadow-hover)]" style={{ boxShadow: 'var(--shadow-card)' }}>
      {/* header */}
      <div className="flex items-start justify-between p-4">
        <div className="flex items-start gap-3">
          <Avatar className="w-10 h-10 md:w-12 md:h-12">
            <AvatarImage src={post.author.avatar} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
              {post.author.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h4 className="font-medium text-foreground text-sm md:text-base">{post.author.name}</h4>
            <p className="text-xs text-muted-foreground">
              @{post.author.username} · {post.author.college}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{post.timestamp}</p>
          </div>
        </div>
        <button className="p-2 hover:bg-muted rounded-lg transition-all min-h-[44px] min-w-[44px] flex items-center justify-center md:min-h-0 md:min-w-0">
          <MoreHorizontal className="w-5 h-5 text-[#475569] dark:text-muted-foreground" />
        </button>
      </div>

      {/* body */}
      <div className="px-4 pb-3">
        <p className="text-foreground whitespace-pre-line text-sm md:text-base">{post.content}</p>
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {post.tags.map((tag, index) => (
              <span
                key={index}
                className="text-primary text-xs md:text-sm hover:underline cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* image */}
      {post.image && (
        <div className="relative aspect-video bg-muted overflow-hidden">
          <img src={post.image} alt="Post" className="w-full h-full object-cover" />
        </div>
      )}

      {/* actions */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border">
        <div className="flex items-center gap-6 md:gap-4">
          <button
            onClick={() => setLiked(!liked)}
            className={`flex items-center gap-2 transition-colors min-h-[44px] min-w-[44px] justify-center md:min-h-0 md:min-w-0 ${
              liked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
            }`}
          >
            <Heart className={`w-5 h-5 ${liked ? "fill-current" : ""}`} />
            <span className="text-sm">{post.likes + (liked ? 1 : 0)}</span>
          </button>

          <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors min-h-[44px] min-w-[44px] justify-center md:min-h-0 md:min-w-0">
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm">{post.comments}</span>
          </button>

          <button className="flex items-center gap-2 text-muted-foreground hover:text-secondary transition-colors min-h-[44px] min-w-[44px] justify-center md:min-h-0 md:min-w-0">
            <Share2 className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={() => setBookmarked(!bookmarked)}
          className="p-2 hover:bg-sidebar-accent rounded-lg transition-all min-h-[44px] min-w-[44px] flex items-center justify-center md:min-h-0 md:min-w-0"
        >
          <Bookmark
            className={`w-5 h-5 ${
              bookmarked ? "fill-primary text-primary" : "text-muted-foreground"
            }`}
          />
        </button>
      </div>
    </div>
  );
}