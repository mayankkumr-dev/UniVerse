import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { Bell, Check, CheckCheck, Heart, MessageCircle, UserPlus, UserCheck, X, Loader2, Megaphone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { useNotifications, type AppNotification } from "../components/NotificationsProvider";
import { useAuth } from "../components/AuthProvider";
import { supabase } from "../../lib/supabase";

// helpers

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
}

function getIcon(type: AppNotification["type"]) {
  switch (type) {
    case "LIKE":
      return <Heart className="w-4 h-4 text-red-500 fill-red-500" />;
    case "COMMENT":
      return <MessageCircle className="w-4 h-4 text-blue-500" />;
    case "FOLLOW":
      return <UserPlus className="w-4 h-4 text-indigo-500" />;
    case "FOLLOW_REQUEST":
      return <UserPlus className="w-4 h-4 text-amber-500" />;
    case "ADMIN_BROADCAST":
      return <Megaphone className="w-4 h-4 text-purple-500" />;
    default:
      return <Bell className="w-4 h-4 text-muted-foreground" />;
  }
}

function getDescription(n: AppNotification): React.ReactNode {
  const name = n.actor?.full_name || "Someone";
  switch (n.type) {
    case "LIKE":
      return (
        <span>
          <strong className="font-semibold text-foreground">{name}</strong>{" "}
          liked your post.
        </span>
      );
    case "COMMENT":
      return (
        <span>
          <strong className="font-semibold text-foreground">{name}</strong>{" "}
          commented: &ldquo;{(n.message || "").slice(0, 60)}
          {(n.message || "").length > 60 ? "…" : ""}&rdquo;
        </span>
      );
    case "FOLLOW":
      return (
        <span>
          <strong className="font-semibold text-foreground">{name}</strong>{" "}
          started following you.
        </span>
      );
    case "FOLLOW_REQUEST":
      return (
        <span>
          <strong className="font-semibold text-foreground">{name}</strong>{" "}
          requested to follow you.
        </span>
      );
    case "ADMIN_BROADCAST":
      return (
        <span>
          <strong className="font-semibold text-foreground">Admin</strong>{" "}
          {n.message || n.title || "sent a notification."}
        </span>
      );
    default:
      return (
        <span>
          {n.title || n.message || "You have a new notification."}
        </span>
      );
  }
}



function NotificationRow({ notification }: { notification: AppNotification }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { markAsRead, removeNotification } = useNotifications();
  const [accepting, setAccepting] = useState(false);
  const [followedBack, setFollowedBack] = useState(false);
  const n = notification;

  const handleRowClick = () => {
    if (!n.is_read) markAsRead(n.id);

    if ((n.type === "LIKE" || n.type === "COMMENT") && n.resource_id) {
      // Navigate to the post (or feed for now)
      navigate("/feed");
    } else if (n.type === "FOLLOW" || n.type === "FOLLOW_REQUEST") {
      // Navigate to the actor's profile - for now go to explore
      navigate("/explore");
    }
  };

  const handleAcceptRequest = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!n.actor_id || !user) return;
    setAccepting(true);
    try {
      // Update the follow row status to 'accepted'
      await supabase
        .from("follows")
        .update({ status: "accepted" })
        .eq("follower_id", n.actor_id)
        .eq("following_id", user.id);

      removeNotification(n.id);
    } catch {
      // silent
    } finally {
      setAccepting(false);
    }
  };

  const handleDeclineRequest = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!n.actor_id || !user) return;
    // Delete the follow row
    await supabase
      .from("follows")
      .delete()
      .eq("follower_id", n.actor_id)
      .eq("following_id", user.id);

    removeNotification(n.id);
  };

  const handleFollowBack = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!n.actor_id || !user) return;
    setAccepting(true);
    try {
      await supabase.from("follows").insert({
        follower_id: user.id,
        following_id: n.actor_id,
      });
      setFollowedBack(true);
    } catch {
      // silent
    } finally {
      setAccepting(false);
    }
  };

  const actorInitials = (n.actor?.full_name || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <button
      onClick={handleRowClick}
      className={`w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-accent/50 border-b border-border/50 ${
        n.is_read ? "opacity-75" : "bg-indigo-50/50 dark:bg-indigo-500/5"
      }`}
    >
      {/* Left: Actor avatar with type icon overlay */}
      <div className="relative flex-shrink-0">
        {n.type === "ADMIN_BROADCAST" ? (
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
            <Megaphone className="w-5 h-5 text-white" />
          </div>
        ) : (
          <Avatar className="w-11 h-11">
            <AvatarImage src={n.actor?.avatar_url || ""} alt={n.actor?.full_name || ""} />
            <AvatarFallback className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white text-xs font-bold">
              {actorInitials}
            </AvatarFallback>
          </Avatar>
        )}
        {/* Type badge */}
        <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-card border-2 border-background flex items-center justify-center">
          {getIcon(n.type)}
        </div>
      </div>

      {/* Center: Description + time */}
      <div className="flex-1 min-w-0">
        {n.type === "ADMIN_BROADCAST" && n.title && (
          <p className="text-sm font-semibold text-foreground mb-0.5">{n.title}</p>
        )}
        <p className="text-sm text-muted-foreground leading-snug">
          {getDescription(n)}
        </p>
        <p className="text-xs text-muted-foreground/70 mt-0.5">
          {timeAgo(n.created_at)}
        </p>

        {/* Follow Request actions */}
        {n.type === "FOLLOW_REQUEST" && (
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={handleAcceptRequest}
              disabled={accepting}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {accepting ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                "Confirm"
              )}
            </button>
            <button
              onClick={handleDeclineRequest}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 text-foreground hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            >
              Delete
            </button>
          </div>
        )}

        {/* Follow back button for FOLLOW type */}
        {n.type === "FOLLOW" && !followedBack && (
          <button
            onClick={handleFollowBack}
            disabled={accepting}
            className="mt-2 px-4 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {accepting ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              "Follow Back"
            )}
          </button>
        )}
        {n.type === "FOLLOW" && followedBack && (
          <span className="mt-2 inline-flex items-center gap-1 text-xs text-green-600 font-medium">
            <UserCheck className="w-3.5 h-3.5" /> Following
          </span>
        )}
      </div>

      {/* Right: Post thumbnail (for LIKE / COMMENT) */}
      {(n.type === "LIKE" || n.type === "COMMENT") && n.post?.image_url && (
        <div className="flex-shrink-0 w-11 h-11 rounded-lg overflow-hidden bg-accent">
          <img
            src={n.post.image_url}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Unread dot */}
      {!n.is_read && (
        <div className="flex-shrink-0 mt-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
        </div>
      )}
    </button>
  );
}



export default function NotificationsPage() {
  const { notifications, unreadCount, loading, markAllAsRead } = useNotifications();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white dark:bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-foreground">Notifications</h1>
            {unreadCount > 0 && (
              <span className="text-xs font-semibold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all read
            </button>
          )}
        </div>
      </header>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center mb-4">
            <Bell className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">
            No notifications yet
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            When someone likes your post, follows you, or comments, you&apos;ll see it here.
          </p>
        </div>
      ) : (
        <div className="pb-24 md:pb-6">
          {notifications.map((n) => (
            <NotificationRow key={n.id} notification={n} />
          ))}
        </div>
      )}
    </div>
  );
}
