import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "./AuthProvider";

interface UnreadMessagesContextType {
  totalUnread: number;
  // sender_id -> unread count
  unreadBySender: Record<string, number>;
  markConversationRead: (senderId: string) => Promise<void>;

  refresh: () => void;
}

const UnreadMessagesContext = createContext<UnreadMessagesContextType | undefined>(undefined);

// tracks unread message counts globally + per conversation
export function UnreadMessagesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [totalUnread, setTotalUnread] = useState(0);
  const [unreadBySender, setUnreadBySender] = useState<Record<string, number>>({});

  const fetchUnreadCounts = useCallback(async () => {
    if (!user) {
      setTotalUnread(0);
      setUnreadBySender({});
      return;
    }

    try {
      // Get unread messages grouped by sender
      const { data, error } = await supabase
        .from("messages")
        .select("sender_id")
        .eq("receiver_id", user.id)
        .eq("is_read", false);

      if (error) {
        console.error("Failed to fetch unread messages:", error);
        return;
      }

      if (!data) {
        setTotalUnread(0);
        setUnreadBySender({});
        return;
      }

      // Build per-sender counts
      const counts: Record<string, number> = {};
      data.forEach((msg) => {
        counts[msg.sender_id] = (counts[msg.sender_id] || 0) + 1;
      });

      setUnreadBySender(counts);
      setTotalUnread(data.length);
    } catch (err) {
      console.error("Error fetching unread counts:", err);
    }
  }, [user]);

  // Initial fetch
  useEffect(() => {
    fetchUnreadCounts();
  }, [fetchUnreadCounts]);

  // Realtime subscription for new messages
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("unread-messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `receiver_id=eq.${user.id}`,
        },
        (payload) => {
          const newMsg = payload.new as { sender_id: string; is_read: boolean };
          if (!newMsg.is_read) {
            setTotalUnread((prev) => prev + 1);
            setUnreadBySender((prev) => ({
              ...prev,
              [newMsg.sender_id]: (prev[newMsg.sender_id] || 0) + 1,
            }));
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // mark messages from a sender as read (db + local state)
  const markConversationRead = useCallback(
    async (senderId: string) => {
      if (!user) return;

      // Optimistic UI update
      const senderCount = unreadBySender[senderId] || 0;
      if (senderCount > 0) {
        setTotalUnread((prev) => Math.max(0, prev - senderCount));
        setUnreadBySender((prev) => {
          const next = { ...prev };
          delete next[senderId];
          return next;
        });
      }

      // Database update
      try {
        await supabase
          .from("messages")
          .update({ is_read: true })
          .eq("sender_id", senderId)
          .eq("receiver_id", user.id)
          .eq("is_read", false);
      } catch (err) {
        console.error("Failed to mark messages as read:", err);
        // Revert on failure
        fetchUnreadCounts();
      }
    },
    [user, unreadBySender, fetchUnreadCounts],
  );

  return (
    <UnreadMessagesContext.Provider
      value={{
        totalUnread,
        unreadBySender,
        markConversationRead,
        refresh: fetchUnreadCounts,
      }}
    >
      {children}
    </UnreadMessagesContext.Provider>
  );
}

// hook for unread message counts
export function useUnreadMessages() {
  const ctx = useContext(UnreadMessagesContext);
  if (!ctx) {
    throw new Error("useUnreadMessages must be used within an UnreadMessagesProvider");
  }
  return ctx;
}
