import { useState, useEffect } from "react";
import { UserProfile } from "../components/UserProfile";
import { PullToRefresh } from "../components/PullToRefresh";
import { useProfile } from "../components/ProfileProvider";
import { supabase } from "../../lib/supabase";

// college abbreviation -> full display name
const COLLEGE_FULL_NAMES: Record<string, string> = {
  BPIT: "Bhagwan Parshuram Institute of Technology",
  BVPCOE: "Bharati Vidyapeeth's College of Engineering",
  GTB4CEC: "Guru Tegh Bahadur 4th Centenary Engineering College",
  GTBIT: "Guru Tegh Bahadur Institute of Technology",
  MAIMS: "Maharaja Agrasen Institute of Management Studies",
  MAIT: "Maharaja Agrasen Institute of Technology",
  MSIT: "Maharaja Surajmal Institute of Technology",
  USICT: "University School of ICT",
};

// grab post/follower/following counts
async function getProfileStats(userId: string) {
  const [postsRes, followersRes, followingRes] = await Promise.all([
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("follows").select("id", { count: "exact", head: true }).eq("following_id", userId),
    supabase.from("follows").select("id", { count: "exact", head: true }).eq("follower_id", userId),
  ]);
  return {
    posts: postsRes.count ?? 0,
    followers: followersRes.count ?? 0,
    following: followingRes.count ?? 0,
  };
}

export default function ProfilePage() {
  const { profile } = useProfile();
  const [stats, setStats] = useState({ posts: 0, followers: 0, following: 0 });

  useEffect(() => {
    if (profile?.id) {
      getProfileStats(profile.id).then(setStats);
    }
  }, [profile?.id]);

  const handleRefresh = async () => {
    if (profile?.id) {
      const fresh = await getProfileStats(profile.id);
      setStats(fresh);
    }
  };

  const collegeCode = profile?.college || "";
  const collegeFullName = COLLEGE_FULL_NAMES[collegeCode] || collegeCode;

  // Clean-slate profile — no mock/placeholder data
  const userProfileData = {
    id: profile?.id || "",
    username: profile?.username || "",
    fullName: profile?.full_name || "UniVerse User",
    batch: profile?.graduation_year?.toString() || profile?.batch || "",
    college: collegeCode,
    collegeFullName,
    avatarUrl: profile?.avatar_url || "",
    coverUrl: (profile as any)?.banner_url || "",
    linkedinUrl: profile?.linkedin_url || "",
    githubUrl: profile?.github_url || "",
    email: profile?.contact_email || profile?.email || "",
    bio: profile?.bio || "",
    branch: "",
    connections: 0,
    posts: stats.posts,
    followers: stats.followers,
    following: stats.following,
    badges: [] as Array<{ text: string; type: "verified" | "role" | "achievement"; color: string }>,
    skills: ((profile as any)?.skills as string[]) || [],
    projects: ((profile as any)?.projects as Array<{
      id: string;
      name: string;
      description: string;
      techStack: string[];
      githubUrl?: string;
      demoUrl?: string;
      image?: string;
    }>) || [],
    societies: ((profile as any)?.societies as Array<{
      name: string;
      role: string;
      logo?: string;
    }>) || [],
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="pb-24 md:pb-6">
        <UserProfile user={userProfileData} isOwnProfile={true} />
      </div>
    </PullToRefresh>
  );
}
