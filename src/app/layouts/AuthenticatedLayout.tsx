import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { MobileHeader } from "../components/MobileHeader";
import { NavigationSidebar } from "../components/NavigationSidebar";
import { MobileBottomNav } from "../components/MobileBottomNav";
import { SettingsBottomSheet } from "../components/SettingsBottomSheet";
import { RightSidebar } from "../components/RightSidebar";
import { PostTypeSelector } from "../components/PostTypeSelector";

// shared shell for all logged-in pages - handles nav, sidebar, mobile bottom bar

// Map URL paths to internal tab names used by nav components
const pathToTab: Record<string, string> = {
  "/feed": "home",
  "/chat": "chat",
  "/explore": "search",
  "/profile": "profile",
  "/settings": "settings",
  "/placements": "placements",
  "/societies": "societies",
  "/saved": "saved",
  "/notifications": "notifications",
};

const tabToPath: Record<string, string> = {
  home: "/feed",
  chat: "/chat",
  search: "/explore",
  profile: "/profile",
  settings: "/settings",
  placements: "/placements",
  societies: "/societies",
  saved: "/saved",
  notifications: "/notifications",
};

export default function AuthenticatedLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showPostTypeSelector, setShowPostTypeSelector] = useState(false);
  const [showSettingsSheet, setShowSettingsSheet] = useState(false);

  const activeTab = pathToTab[location.pathname] || "home";

  const handleTabChange = (tab: string) => {
    const path = tabToPath[tab];
    if (path) {
      navigate(path);
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case "home": return "UniVerse";
      case "search": return "Explore";
      case "placements": return "Jobs";
      case "societies": return "Study Groups";
      case "profile": return "Profile";
      case "chat": return "Chat";
      default: return "UniVerse";
    }
  };

  return (
    <div className="min-h-screen bg-pastel-gradient">
      
      <MobileHeader title={getPageTitle()} />

      {/* main grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 py-0 lg:py-6 px-0 lg:px-4">
        {/* Left Column — Navigation (span 3, hidden on mobile) */}
        <div className="hidden lg:block lg:col-span-3">
          <NavigationSidebar
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onSettingsClick={() => setShowSettingsSheet(true)}
          />
        </div>

        {/* Center Column — Main Content (span 6) */}
        <main className="lg:col-span-6 min-h-screen">
          <Outlet />
        </main>

        {/* Right Column — Widgets (span 3, hidden below lg) */}
        <div className="hidden lg:block lg:col-span-3">
          <RightSidebar activeTab={activeTab} />
        </div>
      </div>

      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onCreatePost={() => setShowPostTypeSelector(true)}
        onSettingsClick={() => setShowSettingsSheet(true)}
      />

      <SettingsBottomSheet
        isOpen={showSettingsSheet}
        onClose={() => setShowSettingsSheet(false)}
        onSavedClick={() => {
          navigate("/saved");
          setShowSettingsSheet(false);
        }}
        onPrivacyClick={() => {
          navigate("/settings");
          setShowSettingsSheet(false);
        }}
        onEditProfileClick={() => {
          navigate("/profile/edit");
          setShowSettingsSheet(false);
        }}
      />

      {showPostTypeSelector && (
        <PostTypeSelector onClose={() => setShowPostTypeSelector(false)} />
      )}
    </div>
  );
}
