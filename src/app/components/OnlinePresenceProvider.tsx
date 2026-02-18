import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "./AuthProvider";

interface OnlinePresenceContextType {

  onlineUsers: Set<string>;

  isOnline: (userId: string) => boolean;
}

const OnlinePresenceContext = createContext<OnlinePresenceContextType | undefined>(undefined);

// tracks who's online via supabase realtime presence
export function OnlinePresenceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) {
      setOnlineUsers(new Set());
      return;
    }

    const channel = supabase.channel("online-users", {
      config: { presence: { key: user.id } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const ids = new Set<string>(Object.keys(state));
        setOnlineUsers(ids);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ user_id: user.id });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  const isOnline = (userId: string) => onlineUsers.has(userId);

  return (
    <OnlinePresenceContext.Provider value={{ onlineUsers, isOnline }}>
      {children}
    </OnlinePresenceContext.Provider>
  );
}

// hook for consuming online status
export function useOnlinePresence() {
  const ctx = useContext(OnlinePresenceContext);
  if (!ctx) {
    throw new Error("useOnlinePresence must be used within an OnlinePresenceProvider");
  }
  return ctx;
}
