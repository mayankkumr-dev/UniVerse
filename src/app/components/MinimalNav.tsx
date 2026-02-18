import { Home, Compass, Briefcase, Bookmark } from "lucide-react";

interface MinimalNavProps {
  activeItem: string;
  onItemChange: (item: string) => void;
}

interface NavIconProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

function NavIcon({ icon, label, active, onClick }: NavIconProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all ${
        active
          ? "text-primary"
          : "text-muted-foreground hover:text-foreground"
      }`}
      title={label}
    >
      <span className={`w-6 h-6 ${active ? "scale-110" : ""} transition-transform`}>
        {icon}
      </span>
      <span className="text-xs">{label}</span>
    </button>
  );
}

export function MinimalNav({ activeItem, onItemChange }: MinimalNavProps) {
  return (
    <div className="flex items-center justify-center gap-2 py-4 border-b border-border bg-background/95 backdrop-blur-md">
      <NavIcon
        icon={<Home />}
        label="Home"
        active={activeItem === "home"}
        onClick={() => onItemChange("home")}
      />
      <NavIcon
        icon={<Compass />}
        label="Explore"
        active={activeItem === "search"}
        onClick={() => onItemChange("search")}
      />
      <NavIcon
        icon={<Briefcase />}
        label="Internships"
        active={activeItem === "placements"}
        onClick={() => onItemChange("placements")}
      />
      <NavIcon
        icon={<Bookmark />}
        label="Saved"
        active={activeItem === "saved"}
        onClick={() => onItemChange("saved")}
      />
    </div>
  );
}
