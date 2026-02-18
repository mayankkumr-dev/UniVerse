import { ReactNode, useState } from "react";
import { MobileHeader } from "./MobileHeader";
import { NavigationSidebar } from "./NavigationSidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { SettingsBottomSheet } from "./SettingsBottomSheet";

interface LayoutProps {
  children: ReactNode;
  rightSidebar?: ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onCreatePost: () => void;
  pageTitle: string;
}

// responsive shell: mobile header+bottom nav on small screens, sidebar grid on desktop
export function Layout({
  children,
  rightSidebar,
  activeTab,
  onTabChange,
  onCreatePost,
  pageTitle,
}: LayoutProps) {
  const [showSettingsSheet, setShowSettingsSheet] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-background">
      <MobileHeader title={pageTitle} />

      {/* 3 column grid */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[260px_1fr_320px] max-w-[1400px] mx-auto">
        {/* left nav (desktop) */}
        <div className="hidden md:block">
          <NavigationSidebar
            activeTab={activeTab}
            onTabChange={onTabChange}
            onSettingsClick={() => setShowSettingsSheet(true)}
          />
        </div>

        {/* main content */}
        <main className="md:border-x border-slate-200 dark:border-border min-h-screen bg-slate-50 dark:bg-background">
          {children}
        </main>

        {/* right sidebar widgets (lg+) */}
        {rightSidebar && (
          <aside className="hidden lg:block sticky top-0 h-screen overflow-y-auto p-6 space-y-6">
            {rightSidebar}

            {/* Footer */}
            <div className="text-xs text-slate-500 dark:text-muted-foreground text-center space-x-3 pt-6">
              <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
              <span>·</span>
              <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
              <span>·</span>
              <a href="#" className="hover:text-indigo-600 transition-colors">Help</a>
            </div>
            <p className="text-xs text-slate-500 dark:text-muted-foreground text-center">
              © 2026 UniVerse
            </p>
          </aside>
        )}
      </div>


      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={onTabChange}
        onCreatePost={onCreatePost}
        onSettingsClick={() => setShowSettingsSheet(true)}
      />


      <SettingsBottomSheet
        isOpen={showSettingsSheet}
        onClose={() => setShowSettingsSheet(false)}
        onSavedClick={() => {
          onTabChange("saved");
          setShowSettingsSheet(false);
        }}
        onPrivacyClick={() => {
          onTabChange("settings");
          setShowSettingsSheet(false);
        }}
        onEditProfileClick={() => {
          onTabChange("profile-edit");
          setShowSettingsSheet(false);
        }}
      />
    </div>
  );
}
