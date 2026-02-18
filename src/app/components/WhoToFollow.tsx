import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { UserPlus } from "lucide-react";

interface User {
  id: string;
  name: string;
  username: string;
  college: string;
  avatar?: string;
  followers: number;
}

const suggestedUsers: User[] = [
  {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    college: "MIT Computer Science",
    followers: 2341,
  },
  {
    id: "2",
    name: "Alex Rivera",
    username: "alexrivera",
    college: "Stanford Engineering",
    followers: 1876,
  },
  {
    id: "3",
    name: "Maya Patel",
    username: "mayapatel",
    college: "Berkeley AI Research",
    followers: 1543,
  },
];

export function WhoToFollow() {
  return (
    <div className="glass-card border rounded-2xl p-5 transition-all">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
        <UserPlus className="w-4 h-4 text-blue-600" />
        Who to Follow
      </h3>
      <div className="space-y-4">
        {suggestedUsers.map((user) => (
          <div key={user.id} className="flex items-start gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={user.avatar} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white">
                {user.name.split(" ").map(n => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-foreground truncate">
                {user.name}
              </h4>
              <p className="text-xs text-muted-foreground truncate">
                @{user.username}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.college}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {user.followers.toLocaleString()} followers
              </p>
            </div>
            <button className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all shadow-sm shadow-blue-600/20">
              Connect
            </button>
          </div>
        ))}
      </div>
      <button className="w-full mt-4 py-2 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors">
        Show More →
      </button>
    </div>
  );
}