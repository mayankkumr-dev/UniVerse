import { Heart, MessageCircle, Calendar, Bookmark } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState } from "react";

interface Event {
  id: string;
  society: {
    name: string;
    logo?: string;
  };
  timestamp: string;
  title: string;
  description: string;
  image: string;
  date: string;
  time: string;
  location: string;
  likes: number;
  comments: number;
  registered: number;
}

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const [liked, setLiked] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  return (
    <div
      className="bg-card border border-border rounded-2xl overflow-hidden transition-all hover:shadow-[var(--shadow-hover)]"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={event.society.logo} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
              {event.society.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h4 className="font-medium text-foreground text-sm md:text-base">{event.society.name}</h4>
            <p className="text-xs text-muted-foreground">{event.timestamp}</p>
          </div>
        </div>
        
        {/* save btn - desktop only */}
        <button
          onClick={() => setIsSaved(!isSaved)}
          className="hidden md:block p-2 rounded-lg hover:bg-sidebar-accent transition-all"
        >
          <Bookmark className={`w-5 h-5 ${isSaved ? "fill-primary text-primary" : "text-muted-foreground"}`} />
        </button>
      </div>

      {/* event image - 4:5 ratio */}
      <div className="relative aspect-[4/5] bg-muted">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 md:p-6">
          <h3 className="text-lg md:text-xl text-white mb-2">{event.title}</h3>
          <p className="text-sm text-white/90 mb-3 line-clamp-2">{event.description}</p>
          <div className="flex flex-wrap items-center gap-2 md:gap-4 text-white/80 text-xs md:text-sm">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>{event.date} · {event.time}</span>
            </div>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">{event.location}</span>
          </div>
        </div>
      </div>

      {/* footer */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-6 md:gap-4">
            <button
              onClick={() => setLiked(!liked)}
              className={`flex items-center gap-2 transition-colors min-h-[44px] min-w-[44px] justify-center md:min-h-0 md:min-w-0 ${
                liked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
              }`}
            >
              <Heart className={`w-5 h-5 ${liked ? "fill-current" : ""}`} />
              <span className="text-sm">{event.likes + (liked ? 1 : 0)}</span>
            </button>

            <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors min-h-[44px] min-w-[44px] justify-center md:min-h-0 md:min-w-0">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm">{event.comments}</span>
            </button>
          </div>

          <span className="text-xs md:text-sm text-muted-foreground">
            {event.registered} registered
          </span>
        </div>

        <button
          onClick={() => setIsRegistered(!isRegistered)}
          className={`w-full py-3 md:py-3 rounded-xl font-medium transition-all min-h-[48px] ${
            isRegistered
              ? "bg-secondary/20 text-secondary border border-secondary"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          {isRegistered ? "✓ Registered" : "Register for Event"}
        </button>
      </div>
    </div>
  );
}