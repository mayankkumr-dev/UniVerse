import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Users } from "lucide-react";

interface Society {
  id: string;
  name: string;
  category: string;
  members: number;
  logo?: string;
}

const societies: Society[] = [
  {
    id: "1",
    name: "The Coding Club",
    category: "Technology",
    members: 1234,
  },
  {
    id: "2",
    name: "Design Society",
    category: "Creative",
    members: 876,
  },
  {
    id: "3",
    name: "Entrepreneurship Cell",
    category: "Business",
    members: 654,
  },
];

export function SuggestedSocieties() {
  return (
    <div className="glass-card border rounded-2xl p-5 transition-all">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
        <Users className="w-4 h-4 text-purple-600" />
        Study Groups
      </h3>
      <div className="space-y-3">
        {societies.map((society) => (
          <div
            key={society.id}
            className="flex items-center justify-between p-3 rounded-xl hover:bg-purple-50/50 dark:hover:bg-purple-500/5 transition-all"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Avatar className="w-10 h-10 flex-shrink-0">
                <AvatarImage src={society.logo} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white">
                  {society.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-foreground truncate">
                  {society.name}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {society.category} · {society.members.toLocaleString()} members
                </p>
              </div>
            </div>
            <button className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all shadow-sm shadow-blue-600/20 flex-shrink-0 ml-2">
              Join
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}