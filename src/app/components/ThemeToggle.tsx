import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface ThemeToggleProps {
  // "row" = full-width toggle for sidebar, "icon" = standalone button
  variant?: "icon" | "row";
}

// icon button or full-width row for sidebars
export function ThemeToggle({ variant = "icon" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  // row variant
  if (variant === "row") {
    return (
      <button
        onClick={toggleTheme}
        className="flex items-center gap-4 w-full px-4 py-3 rounded-xl text-slate-500 dark:text-muted-foreground hover:bg-slate-100 dark:hover:bg-card hover:text-slate-900 dark:hover:text-foreground transition-all"
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        <span className="w-6 h-6 relative flex items-center justify-center">
          {/* Sun icon */}
          <Sun
            className={`w-6 h-6 absolute transition-all duration-300 ${
              isDark
                ? "opacity-100 rotate-0 scale-100"
                : "opacity-0 -rotate-90 scale-0"
            }`}
          />
          {/* Moon icon */}
          <Moon
            className={`w-6 h-6 absolute transition-all duration-300 ${
              isDark
                ? "opacity-0 rotate-90 scale-0"
                : "opacity-100 rotate-0 scale-100"
            }`}
          />
        </span>
        <span className="font-medium text-[15px]">
          {isDark ? "Light Mode" : "Dark Mode"}
        </span>
      </button>
    );
  }

  // icon variant
  return (
    <button
      onClick={toggleTheme}
      className="relative w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center justify-center group"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {/* Sun – visible in dark mode */}
      <Sun
        className={`w-5 h-5 text-amber-500 absolute transition-all duration-300 ${
          isDark
            ? "opacity-100 rotate-0 scale-100"
            : "opacity-0 -rotate-90 scale-0"
        }`}
      />
      {/* Moon – visible in light mode */}
      <Moon
        className={`w-5 h-5 text-indigo-600 absolute transition-all duration-300 ${
          isDark
            ? "opacity-0 rotate-90 scale-0"
            : "opacity-100 rotate-0 scale-100"
        }`}
      />
    </button>
  );
}
