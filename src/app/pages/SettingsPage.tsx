import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Shield, Bell, Palette, LogOut, ChevronRight, Lock, Unlock, HelpCircle } from "lucide-react";
import { useAuth } from "../components/AuthProvider";
import { useProfile } from "../components/ProfileProvider";
import { supabase } from "../../lib/supabase";
import { useNavigate } from "react-router";

export default function SettingsPage() {
  const { signOut, user } = useAuth();
  const { profile, refresh: refreshProfile } = useProfile();
  const navigate = useNavigate();
  const [isPrivate, setIsPrivate] = useState(false);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (profile) setIsPrivate((profile as any).is_private ?? false);
  }, [profile]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const handleTogglePrivacy = async () => {
    if (!user || toggling) return;
    setToggling(true);
    const newValue = !isPrivate;
    setIsPrivate(newValue);
    try {
      await supabase.from("profiles").update({ is_private: newValue }).eq("id", user.id);
      await refreshProfile();
    } catch (err) {
      setIsPrivate(!newValue);
      console.error("Failed to toggle privacy:", err);
    } finally {
      setToggling(false);
    }
  };

  const sections = [
    {
      title: "Account",
      items: [
        { icon: Shield, label: "Privacy & Security", desc: "Manage your account privacy", route: "" },
        { icon: Bell, label: "Notifications", desc: "Configure notification preferences", route: "" },
        { icon: Palette, label: "Appearance", desc: "Theme and display settings", route: "" },
      ],
    },
    {
      title: "Help",
      items: [
        { icon: HelpCircle, label: "Help & Support", desc: "Submit a ticket or get help", route: "/help" },
      ],
    },
  ];

  return (
    <div className="pb-24 md:pb-6">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border p-4 md:p-6">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <SettingsIcon className="w-5 h-5" />
          Settings
        </h2>
      </div>

      <div className="p-4 md:p-6 space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              {section.title}
            </h3>
            <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
              {section.items.map((item) => (
                <button
                  key={item.label}
                  onClick={() => item.route ? navigate(item.route) : undefined}
                  className="w-full flex items-center gap-4 px-4 py-4 hover:bg-accent transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Privacy Toggle */}
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Privacy
          </h3>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="flex items-center gap-4 px-4 py-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                {isPrivate ? (
                  <Lock className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                ) : (
                  <Unlock className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">Private Account</p>
                <p className="text-xs text-muted-foreground">
                  {isPrivate ? "Only approved followers can see your posts" : "Anyone can see your profile and posts"}
                </p>
              </div>
              <button
                onClick={handleTogglePrivacy}
                disabled={toggling}
                className={`relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${
                  isPrivate ? "bg-primary" : "bg-slate-300 dark:bg-slate-600"
                } ${toggling ? "opacity-50" : ""}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                    isPrivate ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-4 px-4 py-4 bg-card border border-border rounded-2xl hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <LogOut className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-red-600">Sign Out</p>
            <p className="text-xs text-muted-foreground">Log out of your account</p>
          </div>
        </button>
      </div>
    </div>
  );
}
