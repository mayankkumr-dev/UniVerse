import { Bookmark, Shield, UserPen, ChevronRight, X, Moon, Sun } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTheme } from "./ThemeProvider";

interface SettingsBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSavedClick: () => void;
  onPrivacyClick: () => void;
  onEditProfileClick?: () => void;
}

// bottom sheet on mobile, dropdown on desktop
export function SettingsBottomSheet({
  isOpen,
  onClose,
  onSavedClick,
  onPrivacyClick,
  onEditProfileClick,
}: SettingsBottomSheetProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  // Prevent body scroll when mobile sheet is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Close desktop dropdown on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const menuItems = [
    {
      icon: <Bookmark className="w-5 h-5" />,
      label: "Saved",
      onClick: onSavedClick,
    },
    {
      icon: <Shield className="w-5 h-5" />,
      label: "Privacy & Settings",
      onClick: onPrivacyClick,
    },
    {
      icon: <UserPen className="w-5 h-5" />,
      label: "Edit Profile",
      onClick: onEditProfileClick,
    },
  ];

  /* Theme toggle row rendered separately for the switch UI */
  const ThemeRow = ({ variant }: { variant: "mobile" | "desktop" }) => (
    <button
      onClick={toggleTheme}
      className={
        variant === "mobile"
          ? "w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50 dark:hover:bg-accent transition-colors active:bg-slate-100 dark:active:bg-accent/80"
          : "w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-accent transition-colors text-left"
      }
    >
      <div className={`flex items-center ${variant === "mobile" ? "gap-4" : "gap-3"}`}>
        <span className={variant === "mobile" ? "text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-muted-foreground"}>
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </span>
        <span className={variant === "mobile" ? "text-base font-medium text-slate-900 dark:text-foreground" : "text-sm font-medium text-slate-900 dark:text-foreground"}>
          {isDark ? "Light Mode" : "Dark Mode"}
        </span>
      </div>
      {/* Toggle switch */}
      <div className={`w-10 h-6 rounded-full transition-colors ${isDark ? "bg-indigo-600" : "bg-slate-300"} relative`}>
        <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${isDark ? "translate-x-5" : "translate-x-1"}`} />
      </div>
    </button>
  );

  return (
    <>
      {/* mobile bottom sheet */}
      {/* Dark Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-50 md:hidden animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden animate-in slide-in-from-bottom duration-300">
        <div className="bg-white dark:bg-background rounded-t-[24px] shadow-2xl">
          {/* Drag Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-12 h-1.5 bg-slate-300 dark:bg-muted-foreground/30 rounded-full" />
          </div>

          {/* Menu Items */}
          <div className="pb-6 pb-safe">
            {menuItems.map((item, i) => (
              <div key={item.label}>
                {i > 0 && (
                  <div className="border-t border-slate-200 dark:border-border mx-6" />
                )}
                <button
                  onClick={item.onClick}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50 dark:hover:bg-accent transition-colors active:bg-slate-100 dark:active:bg-accent/80"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-slate-900 dark:text-slate-100">
                      {item.icon}
                    </span>
                    <span className="text-base font-medium text-slate-900 dark:text-foreground">
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </button>
              </div>
            ))}
            {/* Theme toggle */}
            <div className="border-t border-slate-200 dark:border-border mx-6" />
            <ThemeRow variant="mobile" />
          </div>
        </div>
      </div>

      {/* desktop dropdown */}
      <div
        ref={dropdownRef}
        className="hidden md:block fixed bottom-8 left-[200px] z-50 animate-in fade-in slide-in-from-bottom-2 duration-200"
      >
        <div className="bg-white dark:bg-card rounded-xl shadow-md border border-slate-200 dark:border-border w-64 py-2 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-border">
            <span className="text-sm font-semibold text-slate-900 dark:text-foreground">
              Menu
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-accent transition-colors"
            >
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>

          {/* Items */}
          {menuItems.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-accent transition-colors text-left"
            >
              <span className="text-slate-500 dark:text-muted-foreground">
                {item.icon}
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-foreground">
                {item.label}
              </span>
            </button>
          ))}
          {/* Theme toggle */}
          <div className="border-t border-slate-200 dark:border-border mx-2 my-1" />
          <ThemeRow variant="desktop" />
        </div>
      </div>
    </>
  );
}