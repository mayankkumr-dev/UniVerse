import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "./AuthProvider";

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  banner_url: string | null;
  bio: string | null;
  college: string | null;
  batch: string | null;
  graduation_year: number | null;
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
  contact_email: string | null;
  skills: string[] | null;
  societies: Array<{ name: string; role: string }> | null;
  projects: Array<{ id: string; name: string; description: string; link: string; image: string }> | null;
  is_private: boolean;
  status: "pending" | "approved" | "denied" | "banned";
  role: "user" | "admin";
  created_at: string;
  updated_at: string;
}

interface ProfileContextType {
  profile: Profile | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    // While auth is still resolving, stay in loading state
    if (authLoading) return;

    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Failed to fetch profile:", error);
        setProfile(null);
      } else {
        setProfile(data as Profile);
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user?.id, authLoading]);

  return (
    <ProfileContext.Provider
      value={{ profile, loading, refresh: fetchProfile }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx)
    throw new Error("useProfile must be used within a ProfileProvider");
  return ctx;
}
