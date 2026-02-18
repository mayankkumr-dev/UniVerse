import { Home, MessageCircle, Users, Bell, User } from "lucide-react";
import { useUnreadMessages } from "./UnreadMessagesProvider";
import { useNotifications } from "./NotificationsProvider";

interface MobileBottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onCreatePost: () => void;
  onSettingsClick?: () => void;
}

// bottom tab bar for mobile
export function MobileBottomNav({
  activeTab,
  onTabChange,
}: MobileBottomNavProps) {
  const { totalUnread } = useUnreadMessages();
  const { unreadCount } = useNotifications();

  const items: {
    key: string;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    { key: "home", label: "Home", icon: Home },
    { key: "societies", label: "Groups", icon: Users },
    { key: "chat", label: "Messages", icon: MessageCircle, badge: totalUnread },
    { key: "notifications", label: "Alerts", icon: Bell, badge: unreadCount },
    { key: "profile", label: "Profile", icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass-card border-t border-border/50 pb-safe">
      <div className="grid grid-cols-5 items-center px-2 py-1.5">
        {items.map(({ key, label, icon: Icon, badge }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => onTabChange(key)}
              className="flex flex-col items-center gap-0.5 py-2 px-1 rounded-xl transition-all duration-200"
              aria-label={label}
            >
              <div className="relative">
                <Icon
                  className={`w-6 h-6 transition-colors ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-400 dark:text-muted-foreground"
                  }`}
                  fill={isActive ? "currentColor" : "none"}
                />
                {badge != null && badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-0.5 flex items-center justify-center text-[9px] font-bold text-white bg-red-500 rounded-full">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-medium transition-colors ${
                  isActive
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-400 dark:text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}