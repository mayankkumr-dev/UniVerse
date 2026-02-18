import { X, Bookmark, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

export function SwipeHint() {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    // Show hint only on mobile and only first time
    const hasSeenHint = localStorage.getItem("hasSeenSwipeHint");
    const isMobile = window.innerWidth < 768;
    
    if (!hasSeenHint && isMobile) {
      setTimeout(() => setShowHint(true), 2000);
    }
  }, []);

  const dismissHint = () => {
    setShowHint(false);
    localStorage.setItem("hasSeenSwipeHint", "true");
  };

  if (!showHint) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6 md:hidden">
      <div className="bg-card border border-border rounded-2xl p-6 max-w-sm">
        <button
          onClick={dismissHint}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-sidebar-accent"
        >
          <X className="w-5 h-5" />
        </button>
        
        <h3 className="text-xl mb-4">Pro Tip! 🎯</h3>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <ChevronRight className="w-6 h-6 text-green-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-green-500">Swipe Right</p>
              <p className="text-xs text-muted-foreground">Save & Register for event</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <ChevronLeft className="w-6 h-6 text-red-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-500">Swipe Left</p>
              <p className="text-xs text-muted-foreground">Ignore event</p>
            </div>
          </div>
        </div>
        
        <button
          onClick={dismissHint}
          className="w-full mt-6 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
        >
          Got it!
        </button>
      </div>
    </div>
  );
}
