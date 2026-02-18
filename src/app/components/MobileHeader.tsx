import { Bell, Search, BookOpen, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { useNotifications } from "./NotificationsProvider";

interface MobileHeaderProps {
  title: string;
}

// top bar on mobile - brand + action buttons
export function MobileHeader({ title }: MobileHeaderProps) {
  const navigate = useNavigate();
  const { unreadCount } = useNotifications();

  return (
    <header className="lg:hidden sticky top-0 z-40 glass-card border-b border-border/50 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-md shadow-blue-600/20">
            <BookOpen className="w-4.5 h-4.5 text-white" />
          </div>
          <h1 className="text-lg font-bold text-foreground tracking-tight">{title}</h1>
        </div>

        {/* actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => navigate("/explore")}
            className="p-2 hover:bg-white/50 dark:hover:bg-white/5 rounded-xl transition-colors"
          >
            <Search className="w-5 h-5 text-slate-600 dark:text-muted-foreground" />
          </button>

          <button
            onClick={() => navigate("/feed")}
            className="p-2 hover:bg-white/50 dark:hover:bg-white/5 rounded-xl transition-colors"
          >
            <Plus className="w-5 h-5 text-slate-600 dark:text-muted-foreground" />
          </button>

          <button
            onClick={() => navigate("/notifications")}
            className="p-2 hover:bg-white/50 dark:hover:bg-white/5 rounded-xl transition-colors relative"
          >
            <Bell className="w-5 h-5 text-slate-600 dark:text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-0.5 flex items-center justify-center text-[9px] font-bold text-white bg-red-500 rounded-full">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}