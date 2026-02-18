import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../components/AuthProvider";
import {
  Users,
  ShieldCheck,
  Flag,
  Ban,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
  Search,
  RefreshCw,
  AlertTriangle,
  UserCheck,
  UserX,
  Plus,
  Trash2,
  Eye,
  ChevronDown,
  Globe,
  Wifi,
  Pencil,
  Building2,
  Send,
  Save,
  Bell,
  BellOff,
  Briefcase,
  HelpCircle,
  ExternalLink,
  MapPin,
  DollarSign,
  Megaphone,
} from "lucide-react";

// types
interface Profile {
  id: string;
  username: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  college: string | null;
  batch: string | null;
  status: "pending" | "approved" | "denied" | "banned";
  role: "user" | "admin";
  created_at: string;
}

interface BannedUsername {
  id: string;
  username: string;
  reason: string | null;
  created_at: string;
}

interface Report {
  id: string;
  reporter_id: string;
  reported_id: string;
  reason: string;
  details: string | null;
  status: "open" | "reviewed" | "resolved" | "dismissed";
  created_at: string;
  reporter?: Profile;
  reported?: Profile;
}

type Tab = "registrations" | "users" | "reports" | "banned" | "ips" | "editor" | "societies" | "internships" | "support" | "notify";

interface IPLog {
  id: string;
  user_id: string;
  ip_address: string;
  event_type: "signup" | "login";
  user_agent: string | null;
  created_at: string;
}

interface BannedIP {
  id: string;
  ip_address: string;
  reason: string | null;
  created_at: string;
}

interface SocietyRow {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  banner_url: string | null;
  college: string | null;
  owner_id: string | null;
  created_by: string | null;
  created_at: string;
  owner?: Profile;
}

interface InternshipRow {
  id: string;
  company_name: string;
  role: string;
  stipend: string | null;
  location: string | null;
  apply_link: string | null;
  logo_url: string | null;
  created_at: string;
}

interface SupportTicket {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: "open" | "resolved";
  created_at: string;
  updated_at: string;
  user?: Profile;
}

// helpers
const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    denied: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    banned: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    open: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    reviewed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    resolved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    dismissed: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  };
  return map[status] ?? "bg-slate-100 text-slate-600";
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function AdminPanel() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>("registrations");
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null); // null = checking

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [bannedUsernames, setBannedUsernames] = useState<BannedUsername[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [bannedIPs, setBannedIPs] = useState<BannedIP[]>([]);
  const [userIPLogs, setUserIPLogs] = useState<Map<string, IPLog[]>>(new Map());
  const [expandedUserIPs, setExpandedUserIPs] = useState<string | null>(null);

  // ui state
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [newBanUsername, setNewBanUsername] = useState("");
  const [newBanReason, setNewBanReason] = useState("");
  const [banSubmitting, setBanSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [newBanIP, setNewBanIP] = useState("");
  const [newBanIPReason, setNewBanIPReason] = useState("");
  const [banIPSubmitting, setBanIPSubmitting] = useState(false);

  // editor tab
  const [editorSearch, setEditorSearch] = useState("");
  const [editorResults, setEditorResults] = useState<Profile[]>([]);
  const [editorSearching, setEditorSearching] = useState(false);
  const [editorTarget, setEditorTarget] = useState<Profile | null>(null);
  const [editorForm, setEditorForm] = useState({ full_name: "", bio: "", avatar_url: "", banner_url: "" });
  const [editorNotify, setEditorNotify] = useState(true);
  const [editorSaving, setEditorSaving] = useState(false);

  // societies tab
  const [societiesList, setSocietiesList] = useState<SocietyRow[]>([]);
  const [newSociety, setNewSociety] = useState({ name: "", description: "", college: "", logo_url: "" });
  const [societyCreating, setSocietyCreating] = useState(false);
  const [handoverSocietyId, setHandoverSocietyId] = useState<string | null>(null);
  const [handoverEmail, setHandoverEmail] = useState("");
  const [handoverSubmitting, setHandoverSubmitting] = useState(false);
  const [handoverError, setHandoverError] = useState("");

  // internships tab
  const [internshipsList, setInternshipsList] = useState<InternshipRow[]>([]);
  const [newInternship, setNewInternship] = useState({ company_name: "", role: "", stipend: "", location: "", apply_link: "", logo_url: "" });
  const [internshipCreating, setInternshipCreating] = useState(false);

  // support
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);

  // notifications
  const [notifyMode, setNotifyMode] = useState<"all" | "single">("all");
  const [notifyTitle, setNotifyTitle] = useState("");
  const [notifyMessage, setNotifyMessage] = useState("");
  const [notifySending, setNotifySending] = useState(false);
  const [notifySent, setNotifySent] = useState<string | null>(null);
  const [notifyUserSearch, setNotifyUserSearch] = useState("");
  const [notifyUserResults, setNotifyUserResults] = useState<Profile[]>([]);
  const [notifyUserSearching, setNotifyUserSearching] = useState(false);
  const [notifyTargetUser, setNotifyTargetUser] = useState<Profile | null>(null);

  // check admin role
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setIsAdmin(false);
      return;
    }
    (async () => {
      try {
        const { data } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        setIsAdmin(data?.role === "admin");
      } catch {
        setIsAdmin(false);
      }
    })();
  }, [user, authLoading]);

  // fetch data on tab switch
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case "registrations": {
          const { data } = await supabase
            .from("profiles")
            .select("*")
            .eq("status", "pending")
            .order("created_at", { ascending: false });
          setProfiles(data ?? []);
          break;
        }
        case "users": {
          const { data } = await supabase
            .from("profiles")
            .select("*")
            .order("created_at", { ascending: false });
          setProfiles(data ?? []);
          break;
        }
        case "reports": {
          const { data } = await supabase
            .from("reports")
            .select("*")
            .order("created_at", { ascending: false });

          // Fetch reporter & reported profiles
          if (data && data.length > 0) {
            const userIds = [
              ...new Set(data.flatMap((r) => [r.reporter_id, r.reported_id])),
            ];
            const { data: profilesData } = await supabase
              .from("profiles")
              .select("*")
              .in("id", userIds);
            const profileMap = new Map(
              (profilesData ?? []).map((p: Profile) => [p.id, p])
            );
            setReports(
              data.map((r) => ({
                ...r,
                reporter: profileMap.get(r.reporter_id),
                reported: profileMap.get(r.reported_id),
              }))
            );
          } else {
            setReports([]);
          }
          break;
        }
        case "banned": {
          const { data } = await supabase
            .from("banned_usernames")
            .select("*")
            .order("created_at", { ascending: false });
          setBannedUsernames(data ?? []);
          break;
        }
        case "ips": {
          const { data } = await supabase
            .from("banned_ips")
            .select("*")
            .order("created_at", { ascending: false });
          setBannedIPs(data ?? []);
          break;
        }
        case "societies": {
          const { data } = await supabase
            .from("societies")
            .select("*")
            .order("created_at", { ascending: false });
          if (data && data.length > 0) {
            const ownerIds = [...new Set(data.filter((s: any) => s.owner_id).map((s: any) => s.owner_id))];
            let ownerMap = new Map<string, Profile>();
            if (ownerIds.length > 0) {
              const { data: owners } = await supabase.from("profiles").select("*").in("id", ownerIds);
              ownerMap = new Map((owners ?? []).map((p: Profile) => [p.id, p]));
            }
            setSocietiesList(data.map((s: any) => ({ ...s, owner: ownerMap.get(s.owner_id) })));
          } else {
            setSocietiesList([]);
          }
          break;
        }
        case "editor":
          // no auto-fetch; user searches manually
          break;
        case "internships": {
          const { data } = await supabase
            .from("internships")
            .select("*")
            .order("created_at", { ascending: false });
          setInternshipsList(data ?? []);
          break;
        }
        case "support": {
          const { data } = await supabase
            .from("support_tickets")
            .select("*")
            .order("created_at", { ascending: false });
          if (data && data.length > 0) {
            const userIds = [...new Set(data.map((t: any) => t.user_id))];
            const { data: users } = await supabase.from("profiles").select("*").in("id", userIds);
            const userMap = new Map((users ?? []).map((p: Profile) => [p.id, p]));
            setSupportTickets(data.map((t: any) => ({ ...t, user: userMap.get(t.user_id) })));
          } else {
            setSupportTickets([]);
          }
          break;
        }
      }
    } catch (err) {
      console.error("AdminPanel fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (isAdmin) fetchData();
  }, [isAdmin, fetchData]);

  // actions
  const updateProfileStatus = async (
    profileId: string,
    newStatus: Profile["status"]
  ) => {
    setActionLoading(profileId);
    await supabase
      .from("profiles")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", profileId);
    setActionLoading(null);
    fetchData();
  };

  const updateReportStatus = async (
    reportId: string,
    newStatus: Report["status"]
  ) => {
    setActionLoading(reportId);
    await supabase
      .from("reports")
      .update({
        status: newStatus,
        reviewed_by: user?.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", reportId);
    setActionLoading(null);
    fetchData();
  };

  const banUsername = async () => {
    if (!newBanUsername.trim()) return;
    setBanSubmitting(true);
    await supabase.from("banned_usernames").insert({
      username: newBanUsername.trim().toLowerCase(),
      reason: newBanReason.trim() || null,
      banned_by: user?.id,
    });
    setNewBanUsername("");
    setNewBanReason("");
    setBanSubmitting(false);
    fetchData();
  };

  const removeBannedUsername = async (id: string) => {
    setActionLoading(id);
    await supabase.from("banned_usernames").delete().eq("id", id);
    setActionLoading(null);
    fetchData();
  };

  const fetchUserIPs = async (userId: string) => {
    if (expandedUserIPs === userId) {
      setExpandedUserIPs(null);
      return;
    }
    setExpandedUserIPs(userId);
    const { data } = await supabase
      .from("ip_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setUserIPLogs((prev) => new Map(prev).set(userId, data ?? []));
  };

  const banIP = async () => {
    if (!newBanIP.trim()) return;
    setBanIPSubmitting(true);
    await supabase.from("banned_ips").insert({
      ip_address: newBanIP.trim(),
      reason: newBanIPReason.trim() || null,
      banned_by: user?.id,
    });
    setNewBanIP("");
    setNewBanIPReason("");
    setBanIPSubmitting(false);
    fetchData();
  };

  const removeBannedIP = async (id: string) => {
    setActionLoading(id);
    await supabase.from("banned_ips").delete().eq("id", id);
    setActionLoading(null);
    fetchData();
  };

  const banIPFromUserCard = async (ip: string) => {
    setActionLoading(ip);
    await supabase.from("banned_ips").insert({
      ip_address: ip,
      reason: "Banned via user IP log",
      banned_by: user?.id,
    });
    setActionLoading(null);
  };

  // editor actions
  const editorSearchUsers = async () => {
    if (!editorSearch.trim()) return;
    setEditorSearching(true);
    const q = editorSearch.trim().toLowerCase();
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .or(`full_name.ilike.%${q}%,email.ilike.%${q}%,username.ilike.%${q}%`)
      .limit(20);
    setEditorResults(data ?? []);
    setEditorSearching(false);
  };

  const selectEditorTarget = (p: Profile) => {
    setEditorTarget(p);
    setEditorForm({
      full_name: p.full_name,
      bio: (p as any).bio || "",
      avatar_url: p.avatar_url || "",
      banner_url: (p as any).banner_url || "",
    });
  };

  const editorSave = async () => {
    if (!editorTarget || !user) return;
    setEditorSaving(true);
    const updates: Record<string, any> = {
      full_name: editorForm.full_name,
      bio: editorForm.bio || null,
      avatar_url: editorForm.avatar_url || null,
      banner_url: editorForm.banner_url || null,
      updated_at: new Date().toISOString(),
    };
    await supabase.from("profiles").update(updates).eq("id", editorTarget.id);

    if (editorNotify) {
      await supabase.from("notifications").insert({
        user_id: editorTarget.id,
        type: "admin_edit",
        title: "Profile Modified by Admin",
        message: `An admin has updated your profile information.`,
      });
    }

    setEditorSaving(false);
    setEditorTarget(null);
    setEditorResults([]);
    setEditorSearch("");
  };

  const editorDeletePost = async (postId: string) => {
    setActionLoading(postId);
    await supabase.from("posts").delete().eq("id", postId);
    setActionLoading(null);
  };

  // society actions
  const createSociety = async () => {
    if (!newSociety.name.trim() || !user) return;
    setSocietyCreating(true);
    await supabase.from("societies").insert({
      name: newSociety.name.trim(),
      description: newSociety.description.trim() || null,
      college: newSociety.college.trim() || null,
      logo_url: newSociety.logo_url.trim() || null,
      owner_id: null, // ghost page — no owner yet
      created_by: user.id,
    });
    setNewSociety({ name: "", description: "", college: "", logo_url: "" });
    setSocietyCreating(false);
    fetchData();
  };

  const handoverSociety = async () => {
    if (!handoverEmail.trim() || !handoverSocietyId) return;
    setHandoverSubmitting(true);
    setHandoverError("");

    // Look up user by email
    const { data: targetUser } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("email", handoverEmail.trim().toLowerCase())
      .single();

    if (!targetUser) {
      setHandoverError("No user found with that email.");
      setHandoverSubmitting(false);
      return;
    }

    await supabase
      .from("societies")
      .update({ owner_id: targetUser.id, updated_at: new Date().toISOString() })
      .eq("id", handoverSocietyId);

    // Notify the new owner
    await supabase.from("notifications").insert({
      user_id: targetUser.id,
      type: "society_transfer",
      title: "Society Page Assigned",
      message: `You have been assigned ownership of a society page. Check your "Managed Pages" to get started.`,
      metadata: { society_id: handoverSocietyId },
    });

    setHandoverSocietyId(null);
    setHandoverEmail("");
    setHandoverSubmitting(false);
    fetchData();
  };

  const deleteSociety = async (id: string) => {
    setActionLoading(id);
    await supabase.from("societies").delete().eq("id", id);
    setActionLoading(null);
    fetchData();
  };

  // internship actions
  const createInternship = async () => {
    if (!newInternship.company_name.trim() || !newInternship.role.trim() || !user) return;
    setInternshipCreating(true);
    await supabase.from("internships").insert({
      company_name: newInternship.company_name.trim(),
      role: newInternship.role.trim(),
      stipend: newInternship.stipend.trim() || null,
      location: newInternship.location.trim() || null,
      apply_link: newInternship.apply_link.trim() || null,
      logo_url: newInternship.logo_url.trim() || null,
      created_by: user.id,
    });
    setNewInternship({ company_name: "", role: "", stipend: "", location: "", apply_link: "", logo_url: "" });
    setInternshipCreating(false);
    fetchData();
  };

  const deleteInternship = async (id: string) => {
    setActionLoading(id);
    await supabase.from("internships").delete().eq("id", id);
    setActionLoading(null);
    fetchData();
  };

  // support ticket actions
  const resolveTicket = async (id: string) => {
    setActionLoading(id);
    await supabase.from("support_tickets").update({ status: "resolved", updated_at: new Date().toISOString() }).eq("id", id);
    setActionLoading(null);
    fetchData();
  };

  // search users for notify
  const searchNotifyUsers = async () => {
    if (!notifyUserSearch.trim()) return;
    setNotifyUserSearching(true);
    try {
      const q = notifyUserSearch.trim().toLowerCase();
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .or(`full_name.ilike.%${q}%,username.ilike.%${q}%,email.ilike.%${q}%`)
        .eq("status", "approved")
        .limit(10);
      setNotifyUserResults(data ?? []);
    } catch {
      setNotifyUserResults([]);
    } finally {
      setNotifyUserSearching(false);
    }
  };

  // send notification
  const sendAdminNotification = async () => {
    if (!notifyMessage.trim()) return;
    setNotifySending(true);
    setNotifySent(null);
    try {
      if (notifyMode === "all") {
        // Fetch all approved user ids
        const { data: allProfiles } = await supabase
          .from("profiles")
          .select("id")
          .eq("status", "approved");
        if (allProfiles && allProfiles.length > 0) {
          const rows = allProfiles.map((p: { id: string }) => ({
            user_id: p.id,
            actor_id: user!.id,
            type: "ADMIN_BROADCAST" as const,
            title: notifyTitle.trim() || null,
            message: notifyMessage.trim(),
            is_read: false,
            metadata: {},
          }));
          // Supabase insert accepts arrays — batch insert
          const { error } = await supabase.from("notifications").insert(rows);
          if (error) throw error;
          setNotifySent(`Notification sent to ${allProfiles.length} users.`);
        } else {
          setNotifySent("No approved users found.");
        }
      } else {
        // Single user
        if (!notifyTargetUser) return;
        const { error } = await supabase.from("notifications").insert({
          user_id: notifyTargetUser.id,
          actor_id: user!.id,
          type: "ADMIN_BROADCAST" as const,
          title: notifyTitle.trim() || null,
          message: notifyMessage.trim(),
          is_read: false,
          metadata: {},
        });
        if (error) throw error;
        setNotifySent(`Notification sent to ${notifyTargetUser.full_name}.`);
      }
      setNotifyTitle("");
      setNotifyMessage("");
      setNotifyTargetUser(null);
      setNotifyUserSearch("");
      setNotifyUserResults([]);
    } catch (err) {
      console.error("Failed to send notification:", err);
      setNotifySent("Failed to send notification.");
    } finally {
      setNotifySending(false);
    }
  };

  // filtered data
  const filteredProfiles = profiles.filter(
    (p) =>
      p.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // auth guard
  if (authLoading || isAdmin === null) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!user || isAdmin === false) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center p-6">
        <div className="bg-white dark:bg-card rounded-2xl shadow-lg p-8 text-center max-w-sm w-full border border-slate-200 dark:border-border">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-foreground mb-2">
            Access Denied
          </h2>
          <p className="text-sm text-slate-500 dark:text-muted-foreground mb-6">
            You don't have admin privileges to access this page.
          </p>
          <button
            onClick={() => navigate("/")}
            className="w-full h-11 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // tabs
  const tabs: { key: Tab; label: string; icon: typeof Users }[] = [
    { key: "registrations", label: "Registrations", icon: UserCheck },
    { key: "users", label: "Users", icon: Users },
    { key: "editor", label: "Editor", icon: Pencil },
    { key: "societies", label: "Societies", icon: Building2 },
    { key: "reports", label: "Reports", icon: Flag },
    { key: "banned", label: "Banned Names", icon: Ban },
    { key: "ips", label: "Banned IPs", icon: Globe },
    { key: "internships", label: "Internships", icon: Briefcase },
    { key: "support", label: "Support", icon: HelpCircle },
    { key: "notify", label: "Notify", icon: Megaphone },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-background">
      
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-card/80 backdrop-blur-lg border-b border-slate-200 dark:border-border">
        <div className="max-w-6xl mx-auto flex items-center gap-3 px-4 h-14">
          <button
            onClick={() => navigate("/")}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-accent transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-700 dark:text-foreground" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-foreground">
              Admin Panel
            </h1>
          </div>
          <div className="flex-1" />
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-accent transition-colors disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw
              className={`w-5 h-5 text-slate-600 dark:text-muted-foreground ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-4 h-10 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === key
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "bg-white dark:bg-card text-slate-600 dark:text-muted-foreground border border-slate-200 dark:border-border hover:border-indigo-300 dark:hover:border-indigo-600/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        
        {(activeTab === "registrations" || activeTab === "users") && (
          <div className="relative mb-5">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, username or email…"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-card text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
            />
          </div>
        )}

        
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-7 h-7 text-indigo-600 animate-spin" />
          </div>
        )}

        {/* registrations */}
        {!loading && activeTab === "registrations" && (
          <div className="space-y-3">
            {filteredProfiles.length === 0 ? (
              <EmptyState
                icon={UserCheck}
                title="No pending registrations"
                description="All registrations have been handled."
              />
            ) : (
              filteredProfiles.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  {/* Avatar + info */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {p.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-foreground truncate">
                        {p.full_name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-muted-foreground truncate">
                        @{p.username} · {p.email}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-muted-foreground mt-0.5">
                        {formatDate(p.created_at)}
                      </p>
                    </div>
                  </div>
                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => updateProfileStatus(p.id, "approved")}
                      disabled={actionLoading === p.id}
                      className="flex items-center gap-1.5 px-4 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-all disabled:opacity-50"
                    >
                      {actionLoading === p.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      Approve
                    </button>
                    <button
                      onClick={() => updateProfileStatus(p.id, "denied")}
                      disabled={actionLoading === p.id}
                      className="flex items-center gap-1.5 px-4 h-9 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-all disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Deny
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* users */}
        {!loading && activeTab === "users" && (
          <div className="space-y-3">
            {filteredProfiles.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No users found"
                description="No users match your search."
              />
            ) : (
              filteredProfiles.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border overflow-hidden"
                >
                  <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {p.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-foreground truncate">
                        {p.full_name}
                        {p.role === "admin" && (
                          <span className="ml-2 text-xs bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                            Admin
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-muted-foreground truncate">
                        @{p.username} · {p.email}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge(
                            p.status
                          )}`}
                        >
                          {p.status}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatDate(p.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => fetchUserIPs(p.id)}
                      className={`flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium transition-all border ${
                        expandedUserIPs === p.id
                          ? "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 text-indigo-600"
                          : "border-slate-200 dark:border-border text-slate-600 dark:text-muted-foreground hover:bg-slate-50 dark:hover:bg-accent"
                      }`}
                    >
                      <Wifi className="w-3 h-3" />
                      IPs
                    </button>
                    <UserActions
                      profile={p}
                      loading={actionLoading === p.id}
                      onStatusChange={(s) => updateProfileStatus(p.id, s)}
                    />
                  </div>
                  </div>
                  {/* Expandable IP logs */}
                  {expandedUserIPs === p.id && (
                    <div className="border-t border-slate-100 dark:border-border bg-slate-50/50 dark:bg-accent/30 px-4 py-3">
                      <p className="text-xs font-semibold text-slate-700 dark:text-foreground mb-2 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5" />
                        IP Address History
                      </p>
                      {!userIPLogs.has(p.id) || userIPLogs.get(p.id)!.length === 0 ? (
                        <p className="text-xs text-slate-400 dark:text-muted-foreground">
                          No IP logs recorded for this user.
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto">
                          {userIPLogs.get(p.id)!.map((log) => (
                            <div
                              key={log.id}
                              className="flex items-center gap-3 text-xs bg-white dark:bg-card rounded-lg px-3 py-2 border border-slate-100 dark:border-border"
                            >
                              <code className="font-mono text-slate-900 dark:text-foreground font-medium">
                                {log.ip_address}
                              </code>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                  log.event_type === "signup"
                                    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400"
                                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                                }`}
                              >
                                {log.event_type}
                              </span>
                              <span className="text-slate-400 ml-auto">
                                {formatDate(log.created_at)}
                              </span>
                              <button
                                onClick={() => banIPFromUserCard(log.ip_address)}
                                disabled={actionLoading === log.ip_address}
                                className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all disabled:opacity-50"
                                title="Ban this IP"
                              >
                                {actionLoading === log.ip_address ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  "Ban IP"
                                )}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {userIPLogs.has(p.id) && userIPLogs.get(p.id)!.length > 0 && (
                        <p className="text-[10px] text-slate-400 mt-2">
                          {new Set(userIPLogs.get(p.id)!.map((l) => l.ip_address)).size} unique IP(s) ·{" "}
                          {userIPLogs.get(p.id)!.length} total log(s)
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* reports */}
        {!loading && activeTab === "reports" && (
          <div className="space-y-3">
            {reports.length === 0 ? (
              <EmptyState
                icon={Flag}
                title="No reports"
                description="There are no reports to review."
              />
            ) : (
              reports.map((r) => (
                <div
                  key={r.id}
                  className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="font-semibold text-sm text-slate-900 dark:text-foreground">
                          {r.reason}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ml-auto ${statusBadge(
                            r.status
                          )}`}
                        >
                          {r.status}
                        </span>
                      </div>
                      {r.details && (
                        <p className="text-sm text-slate-600 dark:text-muted-foreground mb-3">
                          {r.details}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-muted-foreground">
                        <span>
                          <span className="font-medium text-slate-700 dark:text-foreground">
                            Reporter:
                          </span>{" "}
                          {r.reporter
                            ? `@${r.reporter.username}`
                            : r.reporter_id.slice(0, 8)}
                        </span>
                        <span>
                          <span className="font-medium text-slate-700 dark:text-foreground">
                            Reported:
                          </span>{" "}
                          {r.reported
                            ? `@${r.reported.username}`
                            : r.reported_id.slice(0, 8)}
                        </span>
                        <span>{formatDate(r.created_at)}</span>
                      </div>
                    </div>
                    {/* Report actions */}
                    {r.status === "open" && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => updateReportStatus(r.id, "reviewed")}
                          disabled={actionLoading === r.id}
                          className="flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all disabled:opacity-50"
                        >
                          <Eye className="w-3 h-3" />
                          Review
                        </button>
                        <button
                          onClick={() => updateReportStatus(r.id, "dismissed")}
                          disabled={actionLoading === r.id}
                          className="flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium bg-slate-200 dark:bg-accent text-slate-700 dark:text-foreground hover:bg-slate-300 dark:hover:bg-accent/80 transition-all disabled:opacity-50"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                    {r.status === "reviewed" && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => updateReportStatus(r.id, "resolved")}
                          disabled={actionLoading === r.id}
                          className="flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition-all disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Resolve
                        </button>
                        <button
                          onClick={() => updateReportStatus(r.id, "dismissed")}
                          disabled={actionLoading === r.id}
                          className="flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium bg-slate-200 dark:bg-accent text-slate-700 dark:text-foreground hover:bg-slate-300 dark:hover:bg-accent/80 transition-all disabled:opacity-50"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* banned usernames */}
        {!loading && activeTab === "banned" && (
          <div>
            {/* Add new banned username */}
            <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4 mb-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground mb-3">
                Ban a Username
              </h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={newBanUsername}
                  onChange={(e) => setNewBanUsername(e.target.value)}
                  placeholder="Username to ban"
                  className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="text"
                  value={newBanReason}
                  onChange={(e) => setNewBanReason(e.target.value)}
                  placeholder="Reason (optional)"
                  className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <button
                  onClick={banUsername}
                  disabled={banSubmitting || !newBanUsername.trim()}
                  className="flex items-center justify-center gap-1.5 px-5 h-10 rounded-full bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-all"
                >
                  {banSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Ban
                </button>
              </div>
            </div>

            {/* List */}
            <div className="space-y-3">
              {bannedUsernames.length === 0 ? (
                <EmptyState
                  icon={Ban}
                  title="No banned usernames"
                  description="No usernames have been banned yet."
                />
              ) : (
                bannedUsernames.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4 flex items-center gap-4"
                  >
                    <div className="w-9 h-9 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
                      <Ban className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-foreground">
                        @{b.username}
                      </p>
                      {b.reason && (
                        <p className="text-xs text-slate-500 dark:text-muted-foreground truncate">
                          {b.reason}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-0.5">
                        {formatDate(b.created_at)}
                      </p>
                    </div>
                    <button
                      onClick={() => removeBannedUsername(b.id)}
                      disabled={actionLoading === b.id}
                      className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-all disabled:opacity-50"
                      title="Remove ban"
                    >
                      {actionLoading === b.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* banned ips */}
        {!loading && activeTab === "ips" && (
          <div>
            {/* Add new banned IP */}
            <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4 mb-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground mb-3">
                Ban an IP Address
              </h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={newBanIP}
                  onChange={(e) => setNewBanIP(e.target.value)}
                  placeholder="IP address (e.g. 192.168.1.1)"
                  className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all font-mono"
                />
                <input
                  type="text"
                  value={newBanIPReason}
                  onChange={(e) => setNewBanIPReason(e.target.value)}
                  placeholder="Reason (optional)"
                  className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <button
                  onClick={banIP}
                  disabled={banIPSubmitting || !newBanIP.trim()}
                  className="flex items-center justify-center gap-1.5 px-5 h-10 rounded-full bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-all"
                >
                  {banIPSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Ban IP
                </button>
              </div>
            </div>

            {/* List */}
            <div className="space-y-3">
              {bannedIPs.length === 0 ? (
                <EmptyState
                  icon={Globe}
                  title="No banned IPs"
                  description="No IP addresses have been banned yet."
                />
              ) : (
                bannedIPs.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4 flex items-center gap-4"
                  >
                    <div className="w-9 h-9 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
                      <Globe className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-foreground font-mono">
                        {b.ip_address}
                      </p>
                      {b.reason && (
                        <p className="text-xs text-slate-500 dark:text-muted-foreground truncate">
                          {b.reason}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-0.5">
                        {formatDate(b.created_at)}
                      </p>
                    </div>
                    <button
                      onClick={() => removeBannedIP(b.id)}
                      disabled={actionLoading === b.id}
                      className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-all disabled:opacity-50"
                      title="Remove IP ban"
                    >
                      {actionLoading === b.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* editor */}
        {!loading && activeTab === "editor" && (
          <div className="space-y-5">
            {/* Search */}
            <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground mb-3">
                Search User to Edit
              </h3>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={editorSearch}
                  onChange={(e) => setEditorSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && editorSearchUsers()}
                  placeholder="Name, email, or username…"
                  className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <button
                  onClick={editorSearchUsers}
                  disabled={editorSearching || !editorSearch.trim()}
                  className="flex items-center gap-1.5 px-5 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-all"
                >
                  {editorSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Search
                </button>
              </div>
            </div>

            {/* Search Results */}
            {editorResults.length > 0 && !editorTarget && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500 dark:text-muted-foreground uppercase tracking-wider">
                  Select a user ({editorResults.length} results)
                </p>
                {editorResults.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => selectEditorTarget(p)}
                    className="w-full bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4 flex items-center gap-4 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all text-left"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {p.full_name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-foreground truncate">{p.full_name}</p>
                      <p className="text-xs text-slate-500 dark:text-muted-foreground truncate">@{p.username} · {p.email}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusBadge(p.status)}`}>{p.status}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Edit Form */}
            {editorTarget && (
              <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {editorTarget.full_name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-foreground">{editorTarget.full_name}</p>
                      <p className="text-xs text-slate-500 dark:text-muted-foreground">@{editorTarget.username} · {editorTarget.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setEditorTarget(null); setEditorResults([]); }}
                    className="text-xs text-slate-500 hover:text-red-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-muted-foreground mb-1">Full Name</label>
                    <input
                      type="text"
                      value={editorForm.full_name}
                      onChange={(e) => setEditorForm((f) => ({ ...f, full_name: e.target.value }))}
                      className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-muted-foreground mb-1">Bio</label>
                    <input
                      type="text"
                      value={editorForm.bio}
                      onChange={(e) => setEditorForm((f) => ({ ...f, bio: e.target.value }))}
                      className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-muted-foreground mb-1">Avatar URL</label>
                    <input
                      type="text"
                      value={editorForm.avatar_url}
                      onChange={(e) => setEditorForm((f) => ({ ...f, avatar_url: e.target.value }))}
                      placeholder="https://…"
                      className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-muted-foreground mb-1">Banner URL</label>
                    <input
                      type="text"
                      value={editorForm.banner_url}
                      onChange={(e) => setEditorForm((f) => ({ ...f, banner_url: e.target.value }))}
                      placeholder="https://…"
                      className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                    />
                  </div>
                </div>

                {/* Notify toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <button
                    type="button"
                    onClick={() => setEditorNotify(!editorNotify)}
                    className={`w-9 h-5 rounded-full relative transition-colors ${editorNotify ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-600"}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${editorNotify ? "left-[18px]" : "left-0.5"}`} />
                  </button>
                  <span className="text-xs text-slate-700 dark:text-muted-foreground flex items-center gap-1">
                    {editorNotify ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                    Notify user of this change
                  </span>
                </label>

                <div className="flex gap-3 pt-1">
                  <button
                    onClick={editorSave}
                    disabled={editorSaving}
                    className="flex items-center gap-1.5 px-5 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium transition-all"
                  >
                    {editorSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                  </button>
                  <button
                    onClick={() => { setEditorTarget(null); setEditorResults([]); }}
                    className="px-5 h-10 rounded-full border border-slate-200 dark:border-border text-sm font-medium text-slate-600 dark:text-muted-foreground hover:bg-slate-50 dark:hover:bg-accent transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Empty state */}
            {!editorTarget && editorResults.length === 0 && !editorSearching && (
              <EmptyState icon={Pencil} title="Universal Editor" description="Search for any user above to edit their profile fields, bio, or images." />
            )}
          </div>
        )}

        {/* societies */}
        {!loading && activeTab === "societies" && (
          <div className="space-y-5">
            {/* Create form */}
            <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground mb-3">
                Create Ghost Society Page
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={newSociety.name}
                  onChange={(e) => setNewSociety((s) => ({ ...s, name: e.target.value }))}
                  placeholder="Society Name *"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="text"
                  value={newSociety.college}
                  onChange={(e) => setNewSociety((s) => ({ ...s, college: e.target.value }))}
                  placeholder="College (optional)"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="text"
                  value={newSociety.description}
                  onChange={(e) => setNewSociety((s) => ({ ...s, description: e.target.value }))}
                  placeholder="Description (optional)"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="text"
                  value={newSociety.logo_url}
                  onChange={(e) => setNewSociety((s) => ({ ...s, logo_url: e.target.value }))}
                  placeholder="Logo URL (optional)"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
              </div>
              <button
                onClick={createSociety}
                disabled={societyCreating || !newSociety.name.trim()}
                className="mt-3 flex items-center gap-1.5 px-5 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-all"
              >
                {societyCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create Ghost Page
              </button>
            </div>

            {/* Societies list */}
            <div className="space-y-3">
              {societiesList.length === 0 ? (
                <EmptyState icon={Building2} title="No Societies" description="No society pages have been created yet." />
              ) : (
                societiesList.map((s) => (
                  <div
                    key={s.id}
                    className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-slate-900 dark:text-foreground">{s.name}</p>
                        {s.description && (
                          <p className="text-xs text-slate-500 dark:text-muted-foreground mt-0.5 truncate">{s.description}</p>
                        )}
                        <div className="flex flex-wrap gap-2 mt-1.5">
                          {s.college && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-accent text-slate-600 dark:text-muted-foreground">
                              {s.college}
                            </span>
                          )}
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${s.owner_id ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"}`}>
                            {s.owner_id ? `Owner: ${s.owner?.full_name || s.owner_id}` : "Unassigned (Ghost)"}
                          </span>
                          <span className="text-[10px] text-slate-400">{formatDate(s.created_at)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Handover */}
                        <button
                          onClick={() => { setHandoverSocietyId(s.id); setHandoverEmail(""); setHandoverError(""); }}
                          className="p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 transition-all"
                          title="Handover ownership"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                        {/* Delete */}
                        <button
                          onClick={() => deleteSociety(s.id)}
                          disabled={actionLoading === s.id}
                          className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-all disabled:opacity-50"
                          title="Delete society"
                        >
                          {actionLoading === s.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Handover dialog (inline) */}
                    {handoverSocietyId === s.id && (
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-border">
                        <p className="text-xs font-medium text-slate-700 dark:text-foreground mb-2">
                          Transfer ownership of <strong>{s.name}</strong>
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="email"
                            value={handoverEmail}
                            onChange={(e) => { setHandoverEmail(e.target.value); setHandoverError(""); }}
                            placeholder="New owner's email"
                            className="flex-1 h-9 px-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                          />
                          <button
                            onClick={handoverSociety}
                            disabled={handoverSubmitting || !handoverEmail.trim()}
                            className="flex items-center gap-1 px-4 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-medium transition-all"
                          >
                            {handoverSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                            Transfer
                          </button>
                          <button
                            onClick={() => setHandoverSocietyId(null)}
                            className="px-3 h-9 rounded-full border border-slate-200 dark:border-border text-xs font-medium text-slate-500 hover:bg-slate-50 dark:hover:bg-accent transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                        {handoverError && (
                          <p className="text-xs text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> {handoverError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* internships */}
        {!loading && activeTab === "internships" && (
          <div className="space-y-5">
            {/* Post new internship form */}
            <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground mb-3">
                Post New Internship
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={newInternship.company_name}
                  onChange={(e) => setNewInternship((s) => ({ ...s, company_name: e.target.value }))}
                  placeholder="Company Name *"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="text"
                  value={newInternship.role}
                  onChange={(e) => setNewInternship((s) => ({ ...s, role: e.target.value }))}
                  placeholder="Role / Position *"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="text"
                  value={newInternship.stipend}
                  onChange={(e) => setNewInternship((s) => ({ ...s, stipend: e.target.value }))}
                  placeholder="Stipend (e.g. ₹15,000/month)"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="text"
                  value={newInternship.location}
                  onChange={(e) => setNewInternship((s) => ({ ...s, location: e.target.value }))}
                  placeholder="Location (Remote / On-site / City)"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="url"
                  value={newInternship.apply_link}
                  onChange={(e) => setNewInternship((s) => ({ ...s, apply_link: e.target.value }))}
                  placeholder="Application Link (URL)"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
                <input
                  type="url"
                  value={newInternship.logo_url}
                  onChange={(e) => setNewInternship((s) => ({ ...s, logo_url: e.target.value }))}
                  placeholder="Company Logo URL (optional)"
                  className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-input text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
              </div>
              <button
                onClick={createInternship}
                disabled={internshipCreating || !newInternship.company_name.trim() || !newInternship.role.trim()}
                className="mt-3 flex items-center gap-1.5 px-5 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-all"
              >
                {internshipCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Post Internship
              </button>
            </div>

            {/* Internships list */}
            <div className="space-y-3">
              {internshipsList.length === 0 ? (
                <EmptyState icon={Briefcase} title="No Internships" description="No internships have been posted yet." />
              ) : (
                internshipsList.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4 flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0 overflow-hidden">
                      {item.logo_url ? (
                        <img src={item.logo_url} alt={item.company_name} className="w-full h-full object-cover" />
                      ) : (
                        <Briefcase className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-foreground">{item.role}</p>
                      <p className="text-xs text-slate-500 dark:text-muted-foreground">{item.company_name}</p>
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        {item.stipend && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center gap-0.5">
                            <DollarSign className="w-2.5 h-2.5" /> {item.stipend}
                          </span>
                        )}
                        {item.location && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5" /> {item.location}
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">{formatDate(item.created_at)}</span>
                      </div>
                      {item.apply_link && (
                        <a href={item.apply_link} target="_blank" rel="noopener noreferrer" className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline mt-1 inline-flex items-center gap-0.5">
                          <ExternalLink className="w-2.5 h-2.5" /> Apply Link
                        </a>
                      )}
                    </div>
                    <button
                      onClick={() => deleteInternship(item.id)}
                      disabled={actionLoading === item.id}
                      className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-all disabled:opacity-50"
                      title="Delete internship"
                    >
                      {actionLoading === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* support */}
        {!loading && activeTab === "support" && (
          <div className="space-y-3">
            {supportTickets.length === 0 ? (
              <EmptyState icon={HelpCircle} title="No Tickets" description="No support tickets have been submitted yet." />
            ) : (
              supportTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {ticket.user?.full_name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm text-slate-900 dark:text-foreground">{ticket.user?.full_name || "Unknown"}</p>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${ticket.status === "open" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"}`}>
                          {ticket.status}
                        </span>
                      </div>
                      {ticket.user && (
                        <p className="text-[10px] text-slate-400 dark:text-muted-foreground">
                          @{ticket.user.username} · {ticket.user.email}
                        </p>
                      )}
                      <p className="text-sm font-medium text-slate-800 dark:text-foreground mt-2">{ticket.subject}</p>
                      <p className="text-xs text-slate-500 dark:text-muted-foreground mt-1 whitespace-pre-wrap">{ticket.message}</p>
                      <p className="text-[10px] text-slate-400 mt-2">{formatDate(ticket.created_at)}</p>
                    </div>
                    {ticket.status === "open" && (
                      <button
                        onClick={() => resolveTicket(ticket.id)}
                        disabled={actionLoading === ticket.id}
                        className="flex items-center gap-1 px-3 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-medium transition-all shrink-0"
                      >
                        {actionLoading === ticket.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* notify */}
        {!loading && activeTab === "notify" && (
          <div className="max-w-xl mx-auto space-y-5">
            {/* Mode toggle */}
            <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-5">
              <div className="flex items-center gap-2 mb-4">
                <Megaphone className="w-5 h-5 text-purple-600" />
                <h2 className="font-bold text-slate-900 dark:text-foreground">Send Notification</h2>
              </div>

              {/* Toggle: All Users / Single User */}
              <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-border mb-5">
                <button
                  onClick={() => { setNotifyMode("all"); setNotifyTargetUser(null); setNotifyUserSearch(""); setNotifyUserResults([]); }}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-all ${
                    notifyMode === "all"
                      ? "bg-indigo-600 text-white"
                      : "bg-white dark:bg-card text-slate-600 dark:text-muted-foreground hover:bg-slate-50 dark:hover:bg-accent"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  All Users
                </button>
                <button
                  onClick={() => setNotifyMode("single")}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-all ${
                    notifyMode === "single"
                      ? "bg-indigo-600 text-white"
                      : "bg-white dark:bg-card text-slate-600 dark:text-muted-foreground hover:bg-slate-50 dark:hover:bg-accent"
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  Single User
                </button>
              </div>

              {/* Single user search */}
              {notifyMode === "single" && (
                <div className="mb-5 space-y-3">
                  {!notifyTargetUser ? (
                    <>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            value={notifyUserSearch}
                            onChange={(e) => setNotifyUserSearch(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && searchNotifyUsers()}
                            placeholder="Search by name, username or email…"
                            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-card text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                          />
                        </div>
                        <button
                          onClick={searchNotifyUsers}
                          disabled={notifyUserSearching || !notifyUserSearch.trim()}
                          className="px-4 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium disabled:opacity-50 transition-all"
                        >
                          {notifyUserSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                        </button>
                      </div>
                      {notifyUserResults.length > 0 && (
                        <div className="border border-slate-200 dark:border-border rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-border">
                          {notifyUserResults.map((p) => (
                            <button
                              key={p.id}
                              onClick={() => { setNotifyTargetUser(p); setNotifyUserResults([]); }}
                              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-accent text-left transition-colors"
                            >
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                {p.full_name?.[0]?.toUpperCase() || "?"}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-900 dark:text-foreground truncate">{p.full_name}</p>
                                <p className="text-[10px] text-slate-400 dark:text-muted-foreground">@{p.username} · {p.email}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl px-3 py-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {notifyTargetUser.full_name?.[0]?.toUpperCase() || "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-foreground truncate">{notifyTargetUser.full_name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-muted-foreground">@{notifyTargetUser.username}</p>
                      </div>
                      <button
                        onClick={() => setNotifyTargetUser(null)}
                        className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-accent transition-colors"
                      >
                        <XCircle className="w-4 h-4 text-slate-400" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Title (optional) */}
              <div className="mb-3">
                <label className="text-xs font-medium text-slate-500 dark:text-muted-foreground block mb-1">Title (optional)</label>
                <input
                  type="text"
                  value={notifyTitle}
                  onChange={(e) => setNotifyTitle(e.target.value)}
                  placeholder="e.g. System Update"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-card text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all"
                />
              </div>

              {/* Message (required) */}
              <div className="mb-4">
                <label className="text-xs font-medium text-slate-500 dark:text-muted-foreground block mb-1">Message *</label>
                <textarea
                  value={notifyMessage}
                  onChange={(e) => setNotifyMessage(e.target.value)}
                  placeholder="Type your notification message…"
                  rows={4}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-border bg-white dark:bg-card text-sm text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 transition-all resize-none"
                />
              </div>

              {/* Send button */}
              <button
                onClick={sendAdminNotification}
                disabled={notifySending || !notifyMessage.trim() || (notifyMode === "single" && !notifyTargetUser)}
                className="w-full flex items-center justify-center gap-2 h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {notifySending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {notifyMode === "all" ? "Send to All Users" : "Send to User"}
              </button>

              {/* Success/failure banner */}
              {notifySent && (
                <div className={`mt-3 text-sm font-medium text-center px-3 py-2.5 rounded-xl ${
                  notifySent.includes("Failed")
                    ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                    : "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                }`}>
                  {notifySent}
                </div>
              )}
            </div>

            {/* Info callout */}
            <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/30 rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                {notifyMode === "all"
                  ? "This will send a notification to every approved user. Users will see it in their notification centre with the admin megaphone badge."
                  : "This will send a notification to the selected user only. They will receive it in real-time if they are online."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// sub-components

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Users;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-10 text-center">
      <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-accent flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6 text-slate-400 dark:text-muted-foreground" />
      </div>
      <p className="font-semibold text-slate-900 dark:text-foreground text-sm">
        {title}
      </p>
      <p className="text-xs text-slate-500 dark:text-muted-foreground mt-1">
        {description}
      </p>
    </div>
  );
}

function UserActions({
  profile,
  loading,
  onStatusChange,
}: {
  profile: Profile;
  loading: boolean;
  onStatusChange: (status: Profile["status"]) => void;
}) {
  const [open, setOpen] = useState(false);

  const actions: { label: string; status: Profile["status"]; icon: typeof Users; color: string }[] = [];

  if (profile.status !== "approved") {
    actions.push({
      label: "Approve",
      status: "approved",
      icon: UserCheck,
      color: "text-emerald-600",
    });
  }
  if (profile.status !== "denied") {
    actions.push({
      label: "Deny",
      status: "denied",
      icon: UserX,
      color: "text-amber-600",
    });
  }
  if (profile.status !== "banned") {
    actions.push({
      label: "Ban",
      status: "banned",
      icon: Ban,
      color: "text-red-600",
    });
  }
  if (profile.status === "banned") {
    actions.push({
      label: "Unban",
      status: "approved",
      icon: CheckCircle2,
      color: "text-emerald-600",
    });
  }

  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen(!open)}
        disabled={loading}
        className="flex items-center gap-1.5 px-4 h-9 rounded-full border border-slate-200 dark:border-border text-sm font-medium text-slate-700 dark:text-foreground hover:bg-slate-50 dark:hover:bg-accent transition-all disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <>
            Actions
            <ChevronDown className="w-3.5 h-3.5" />
          </>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border shadow-lg py-1 min-w-[140px]">
            {actions.map((a) => (
              <button
                key={a.status + a.label}
                onClick={() => {
                  setOpen(false);
                  onStatusChange(a.status);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-accent transition-colors"
              >
                <a.icon className={`w-3.5 h-3.5 ${a.color}`} />
                <span className={a.color}>{a.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
