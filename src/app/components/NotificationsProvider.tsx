import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "./AuthProvider";

export interface AppNotification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: "LIKE" | "COMMENT" | "FOLLOW" | "FOLLOW_REQUEST" | "info" | "admin_edit" | "society_transfer" | "mention" | "ADMIN_BROADCAST";
  resource_id: string | null;
  title: string | null;
  message: string | null;
  is_read: boolean;
  metadata: Record<string, any>;
  created_at: string;

  actor?: {
    id: string;
    username: string;
    full_name: string;
    avatar_url: string | null;
  };

  post?: {
    id: string;
    image_url: string | null;
    content: string | null;
  };
}

interface NotificationsContextType {
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;

  markAsRead: (id: string) => Promise<void>;

  markAllAsRead: () => Promise<void>;

  removeNotification: (id: string) => void;

  refresh: () => void;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  // fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("notifications")
        .select(`
          *,
          actor:profiles!notifications_actor_id_fkey (id, username, full_name, avatar_url),
          post:posts!notifications_resource_id_fkey (id, image_url, content)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) {
        // Fallback: fetch without joins if the FK names don't match
        const { data: fallback } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(50);
        setNotifications((fallback as AppNotification[]) || []);
      } else {
        setNotifications((data as unknown as AppNotification[]) || []);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Initial fetch
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // realtime updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("notifications-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          // Re-fetch to get joined data
          fetchNotifications();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchNotifications]);


  const unreadCount = notifications.filter((n) => !n.is_read).length;


  const markAsRead = useCallback(
    async (id: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      );
      await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    },
    [],
  );


  const markAllAsRead = useCallback(async () => {
    if (!user) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
  }, [user]);


  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    supabase.from("notifications").delete().eq("id", id).then(() => {});
  }, []);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        removeNotification,
        refresh: fetchNotifications,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within a NotificationsProvider");
  return ctx;
}
