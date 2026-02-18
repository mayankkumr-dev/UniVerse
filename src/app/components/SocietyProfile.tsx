import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Users, Calendar, Trophy, MapPin, Mail, Globe } from "lucide-react";
import { useState } from "react";

interface SocietyProfileProps {
  society: {
    name: string;
    logo?: string;
    coverImage?: string;
    description: string;
    members: number;
    eventsHosted: number;
    rating: string;
    founded: string;
    location: string;
    email: string;
    website: string;
  };
}

const pastEvents = [
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1511578314322-379afb476865?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1464047736614-af63643285bf?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=400&fit=crop",
];

export function SocietyProfile({ society }: SocietyProfileProps) {
  const [activeTab, setActiveTab] = useState("posts");

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header with Cover Image */}
      <div className="bg-card border border-border rounded-xl overflow-hidden backdrop-blur-sm">
        {/* Cover Image */}
        <div className="relative h-48 md:h-64 bg-gradient-to-br from-primary via-secondary to-purple-600">
          {society.coverImage && (
            <img
              src={society.coverImage}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Profile Info */}
        <div className="relative px-4 md:px-8 pb-4 md:pb-6">
          {/* Logo overlapping cover */}
          <div className="absolute -top-12 md:-top-16 left-4 md:left-8">
            <Avatar className="w-24 h-24 md:w-32 md:h-32 border-4 border-background">
              <AvatarImage src={society.logo} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-2xl md:text-3xl">
                {society.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="pt-14 md:pt-20">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl mb-2">{society.name}</h1>
                <p className="text-muted-foreground text-sm md:text-base max-w-2xl">
                  {society.description}
                </p>
                
                <div className="flex flex-wrap gap-3 md:gap-4 mt-4 text-xs md:text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    <span>{society.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>Founded {society.founded}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{society.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-4 h-4" />
                    <a href={society.website} className="hover:text-primary transition-colors truncate">
                      {society.website}
                    </a>
                  </div>
                </div>
              </div>

              <button className="w-full md:w-auto px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all min-h-[48px]">
                Join Society
              </button>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="border-t border-border px-4 md:px-8 py-4">
          <div className="flex items-center gap-4 md:gap-8 overflow-x-auto">
            <div className="flex items-center gap-2 flex-shrink-0">
              <Users className="w-5 h-5 text-primary" />
              <span className="font-medium text-foreground text-sm md:text-base">{society.members.toLocaleString()}</span>
              <span className="text-xs md:text-sm text-muted-foreground">Members</span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Calendar className="w-5 h-5 text-secondary" />
              <span className="font-medium text-foreground text-sm md:text-base">{society.eventsHosted}</span>
              <span className="text-xs md:text-sm text-muted-foreground">Events Hosted</span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-medium text-foreground text-sm md:text-base">{society.rating}</span>
              <span className="text-xs md:text-sm text-muted-foreground">Top Rated</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-border px-4 md:px-8 overflow-x-auto">
          <div className="flex gap-4 md:gap-8 min-w-max">
            {["posts", "events", "team", "about"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 md:py-4 border-b-2 transition-colors capitalize text-sm md:text-base whitespace-nowrap ${
                  activeTab === tab
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab === "events" ? "Upcoming Events" : tab === "team" ? "Team Members" : tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "posts" && (
        <div className="grid grid-cols-3 gap-1">
          {pastEvents.map((image, index) => (
            <div
              key={index}
              className="aspect-square bg-muted overflow-hidden cursor-pointer group"
            >
              <img
                src={image}
                alt={`Event ${index + 1}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
          ))}
        </div>
      )}

      {activeTab === "events" && (
        <div className="bg-card border border-border rounded-xl p-6 md:p-8 text-center backdrop-blur-sm">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm md:text-base text-muted-foreground">No upcoming events scheduled</p>
        </div>
      )}

      {activeTab === "team" && (
        <div className="bg-card border border-border rounded-xl p-6 md:p-8 text-center backdrop-blur-sm">
          <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm md:text-base text-muted-foreground">Team members list coming soon</p>
        </div>
      )}

      {activeTab === "about" && (
        <div className="bg-card border border-border rounded-xl p-6 md:p-8 backdrop-blur-sm">
          <h3 className="mb-4 text-lg md:text-xl">About {society.name}</h3>
          <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
            {society.description}
          </p>
          <div className="mt-6 space-y-3">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm mb-1">Location</h4>
                <p className="text-sm text-muted-foreground">{society.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm mb-1">Contact</h4>
                <p className="text-sm text-muted-foreground break-all">{society.email}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}