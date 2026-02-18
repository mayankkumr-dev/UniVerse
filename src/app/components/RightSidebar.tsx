import { useEffect, useState, useCallback } from "react";
import {
  BarChart3,
  Hash,
  TrendingUp,
  UserPlus,
  Users,
  FileText,
  Calendar,
  MapPin,
  Clock,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useProfile } from "./ProfileProvider";
import { useAuth } from "./AuthProvider";
import { supabase } from "../../lib/supabase";
import { TrendingInternships } from "./TrendingInternships";
import { UpcomingEvents } from "./UpcomingEvents";

// types
interface SuggestedUser {
  id: string;
  full_name: string;
  username: string;
  avatar_url: string | null;
  college: string | null;
}

// study stats
function StudyStatsWidget() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [postCount, setPostCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [posts, following, followers] = await Promise.all([
        supabase
          .from("posts")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("follows")
          .select("id", { count: "exact", head: true })
          .eq("follower_id", user.id)
          .eq("status", "accepted"),
        supabase
          .from("follows")
          .select("id", { count: "exact", head: true })
          .eq("following_id", user.id)
          .eq("status", "accepted"),
      ]);
      setPostCount(posts.count ?? 0);
      setFollowingCount(following.count ?? 0);
      setFollowersCount(followers.count ?? 0);
    })();
  }, [user]);

  return (
    <div className="glass-card border rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-4 h-4 text-blue-600" />
        <h3 className="text-sm font-semibold text-foreground">Study Stats</h3>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10">
          <FileText className="w-4 h-4 text-blue-600 mx-auto mb-1" />
          <p className="text-lg font-bold text-blue-600">{postCount}</p>
          <p className="text-[10px] text-muted-foreground">Posts</p>
        </div>
        <div className="text-center p-3 rounded-xl bg-purple-50 dark:bg-purple-500/10">
          <Users className="w-4 h-4 text-purple-600 mx-auto mb-1" />
          <p className="text-lg font-bold text-purple-600">{followingCount}</p>
          <p className="text-[10px] text-muted-foreground">Following</p>
        </div>
        <div className="text-center p-3 rounded-xl bg-pink-50 dark:bg-pink-500/10">
          <UserPlus className="w-4 h-4 text-pink-600 mx-auto mb-1" />
          <p className="text-lg font-bold text-pink-600">{followersCount}</p>
          <p className="text-[10px] text-muted-foreground">Followers</p>
        </div>
      </div>
    </div>
  );
}

// trending topics
const trendingTopics = [
  { tag: "NEETBiology", posts: 2430, trending: true },
  { tag: "JEEPhysics", posts: 1890 },
  { tag: "PlacementSeason", posts: 1340 },
  { tag: "CampusFest2026", posts: 987 },
  { tag: "TechFest", posts: 756 },
];

function TrendingTopicsWidget() {
  return (
    <div className="glass-card border rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-blue-600" />
        <h3 className="text-sm font-semibold text-foreground">Trending Topics</h3>
      </div>
      <div className="space-y-2.5">
        {trendingTopics.map((topic, i) => (
          <div
            key={topic.tag}
            className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50/50 dark:hover:bg-blue-500/5 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <Hash className="w-3.5 h-3.5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-foreground group-hover:text-blue-600 transition-colors">
                  {topic.tag}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {topic.posts.toLocaleString()} posts
                </p>
              </div>
            </div>
            <span className="text-sm font-semibold text-muted-foreground/50">
              {i + 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// suggested students
function SuggestedStudentsWidget() {
  const { user } = useAuth();
  const [users, setUsers] = useState<SuggestedUser[]>([]);

  const fetchSuggested = useCallback(async () => {
    if (!user) return;
    // Get 3 random approved users that aren't the current user
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, username, avatar_url, college")
      .eq("status", "approved")
      .neq("id", user.id)
      .limit(3);
    setUsers(data ?? []);
  }, [user]);

  useEffect(() => {
    fetchSuggested();
  }, [fetchSuggested]);

  const handleFollow = async (targetId: string) => {
    if (!user) return;
    await supabase.from("follows").insert({
      follower_id: user.id,
      following_id: targetId,
    });
    // Remove from suggestions
    setUsers((prev) => prev.filter((u) => u.id !== targetId));
  };

  if (users.length === 0) return null;

  return (
    <div className="glass-card border rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <UserPlus className="w-4 h-4 text-blue-600" />
        <h3 className="text-sm font-semibold text-foreground">Suggested Students</h3>
      </div>
      <div className="space-y-3">
        {users.map((u) => {
          const initials = (u.full_name || "?")
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          return (
            <div key={u.id} className="flex items-center gap-3">
              <Avatar className="w-10 h-10 ring-2 ring-blue-100 dark:ring-blue-500/20">
                <AvatarImage src={u.avatar_url || ""} alt={u.full_name} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {u.full_name}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  @{u.username} {u.college ? `· ${u.college}` : ""}
                </p>
              </div>
              <button
                onClick={() => handleFollow(u.id)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-sm shadow-blue-600/20"
              >
                Connect
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// footer
function FooterLinks() {
  return (
    <div className="text-center space-y-1 py-2">
      <div className="text-[10px] text-muted-foreground space-x-2">
        <a href="#" className="hover:text-blue-600 transition-colors">Terms</a>
        <span>·</span>
        <a href="#" className="hover:text-blue-600 transition-colors">Privacy</a>
        <span>·</span>
        <a href="#" className="hover:text-blue-600 transition-colors">Help</a>
      </div>
      <p className="text-[10px] text-muted-foreground/60">© 2026 UniVerse</p>
    </div>
  );
}


interface RightSidebarProps {
  activeTab: string;
}

export function RightSidebar({ activeTab }: RightSidebarProps) {
  return (
    <div className="sticky top-6 h-[calc(100vh-3rem)] overflow-y-auto scrollbar-hide space-y-5 pb-6">
      {/* Always show Stats */}
      <StudyStatsWidget />

      {/* Context-dependent widgets */}
      {(activeTab === "home" || activeTab === "search") && <TrendingTopicsWidget />}
      {(activeTab === "home" || activeTab === "search" || activeTab === "profile") && (
        <SuggestedStudentsWidget />
      )}
      {activeTab === "placements" && (
        <>
          <TrendingInternships />
          <UpcomingEvents />
        </>
      )}
      {(activeTab === "societies" || activeTab === "profile") && <UpcomingEvents />}

      <FooterLinks />
    </div>
  );
}
