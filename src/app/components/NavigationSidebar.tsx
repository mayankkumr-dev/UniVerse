import {
  Home,
  Search,
  Users,
  Briefcase,
  MessageCircle,
  Bell,
  Settings,
  BookOpen,
  User,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useProfile } from "./ProfileProvider";
import { useUnreadMessages } from "./UnreadMessagesProvider";
import { useNotifications } from "./NotificationsProvider";

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  badge?: number;
}

function NavItem({ icon, label, active = false, onClick, badge }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl transition-all duration-200 group relative ${
        active
          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
          : "text-slate-600 dark:text-muted-foreground hover:bg-white/60 dark:hover:bg-white/5 hover:text-blue-600 dark:hover:text-blue-400"
      }`}
    >
      <span className="w-5 h-5 flex-shrink-0">{icon}</span>
      <span className="font-medium text-sm">{label}</span>
      {badge != null && badge > 0 && (
        <span className={`ml-auto text-[10px] font-bold rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center ${
          active
            ? "bg-white/25 text-white"
            : "bg-red-500 text-white"
        }`}>
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </button>
  );
}

interface NavigationSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onSettingsClick?: () => void;
}

// desktop left sidebar - blue active state with glass card look
export function NavigationSidebar({
  activeTab,
  onTabChange,
  onSettingsClick,
}: NavigationSidebarProps) {
  const { profile } = useProfile();
  const { totalUnread } = useUnreadMessages();
  const { unreadCount } = useNotifications();

  const displayName = profile?.full_name || "User";
  const displayUsername = profile?.username ? `@${profile.username}` : "";
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="sticky top-6 h-[calc(100vh-3rem)]">
      <div className="glass-card border rounded-2xl h-full flex flex-col p-4">
        {/* Brand */}
        <div className="px-2 pt-2 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">
                UniVerse
              </h1>
              <p className="text-[10px] text-muted-foreground -mt-0.5">Campus Network</p>
            </div>
          </div>
        </div>

        {/* nav links */}
        <nav className="flex-1 space-y-1 overflow-y-auto">
          <NavItem
            icon={<Home className="w-5 h-5" />}
            label="Home"
            active={activeTab === "home"}
            onClick={() => onTabChange("home")}
          />
          <NavItem
            icon={<Search className="w-5 h-5" />}
            label="Explore"
            active={activeTab === "search"}
            onClick={() => onTabChange("search")}
          />
          <NavItem
            icon={<MessageCircle className="w-5 h-5" />}
            label="Messages"
            active={activeTab === "chat"}
            onClick={() => onTabChange("chat")}
            badge={totalUnread}
          />
          <NavItem
            icon={<Bell className="w-5 h-5" />}
            label="Alerts"
            active={activeTab === "notifications"}
            onClick={() => onTabChange("notifications")}
            badge={unreadCount}
          />
          <NavItem
            icon={<Users className="w-5 h-5" />}
            label="Study Groups"
            active={activeTab === "societies"}
            onClick={() => onTabChange("societies")}
          />
          <NavItem
            icon={<Briefcase className="w-5 h-5" />}
            label="Placements"
            active={activeTab === "placements"}
            onClick={() => onTabChange("placements")}
          />
        </nav>

        {/* user card + settings at bottom */}
        <div className="pt-4 border-t border-border/50 space-y-1">
          {/* profile link */}
          <button
            onClick={() => onTabChange("profile")}
            className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-2xl transition-all duration-200 ${
              activeTab === "profile"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                : "text-slate-600 dark:text-muted-foreground hover:bg-white/60 dark:hover:bg-white/5"
            }`}
          >
            <Avatar className="w-8 h-8 flex-shrink-0 ring-2 ring-white/50 dark:ring-white/10">
              <AvatarImage src={profile?.avatar_url || ""} alt={displayName} />
              <AvatarFallback
                className={`text-xs font-bold ${
                  activeTab === "profile"
                    ? "bg-white/20 text-white"
                    : "bg-gradient-to-br from-blue-500 to-purple-500 text-white"
                }`}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 text-left">
              <p className="font-medium text-sm truncate">{displayName}</p>
              {displayUsername && (
                <p className={`text-[11px] truncate ${
                  activeTab === "profile" ? "text-white/70" : "text-muted-foreground"
                }`}>
                  {displayUsername}
                </p>
              )}
            </div>
          </button>

          <NavItem
            icon={<Settings className="w-5 h-5" />}
            label="Settings"
            onClick={onSettingsClick}
          />
        </div>
      </div>
    </div>
  );
}