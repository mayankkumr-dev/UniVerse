import { Upload, QrCode } from "lucide-react";
import { useState } from "react";

export function FloatingActionButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-24 right-6 z-40 md:hidden">
      {/* Quick Actions Menu */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 bg-card border border-border rounded-2xl shadow-xl p-3 space-y-2 min-w-[160px]">
          <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:bg-sidebar-accent transition-all text-left">
            <Upload className="w-5 h-5 text-primary" />
            <span className="text-sm">Upload Note</span>
          </button>
          <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:bg-sidebar-accent transition-all text-left">
            <QrCode className="w-5 h-5 text-secondary" />
            <span className="text-sm">Scan QR Code</span>
          </button>
        </div>
      )}

      {/* Main FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full bg-gradient-to-r from-secondary to-purple-600 flex items-center justify-center shadow-lg shadow-secondary/50 transition-transform ${
          isOpen ? "rotate-45" : ""
        }`}
      >
        <Upload className="w-6 h-6 text-white" />
      </button>
    </div>
  );
}
