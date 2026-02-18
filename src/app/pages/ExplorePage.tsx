import { PostCard } from "../components/PostCard";
import { SearchBar } from "../components/SearchBar";
import { PullToRefresh } from "../components/PullToRefresh";

const mockPosts = [
  {
    id: "1",
    author: { name: "Emma Johnson", username: "emmaj", college: "Stanford University" },
    content: "Just wrapped up an amazing presentation on quantum computing! 🚀",
    timestamp: "2h ago",
    likes: 234,
    comments: 45,
    image: "https://images.unsplash.com/photo-1723987135977-ae935608939e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwc3R1ZGVudHMlMjBzdHVkeWluZyUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzcxMTM0NDA3fDA&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["QuantumComputing", "TechTalk"],
  },
  {
    id: "2",
    author: { name: "Marcus Lee", username: "marcuslee", college: "MIT Media Lab" },
    content: "Looking for teammates for the upcoming hackathon! 💻",
    timestamp: "4h ago",
    likes: 156,
    comments: 67,
    image: "https://images.unsplash.com/photo-1638202677704-b74690bb8fa9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWNrYXRob24lMjBjb2RpbmclMjB0ZWFtfGVufDF8fHx8MTc3MTEzNDQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["Hackathon", "TeamSearch"],
  },
];

export default function ExplorePage() {
  const handleRefresh = () =>
    new Promise<void>((resolve) => setTimeout(() => resolve(), 1500));

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border p-4 md:p-6 space-y-4">
        <div className="hidden md:block">
          <h2 className="text-lg font-bold text-foreground">Explore</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Discover new content and connect with others
          </p>
        </div>
        <SearchBar />
      </div>
      <div className="p-4 md:p-6 space-y-4 pb-24 md:pb-6">
        {mockPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </PullToRefresh>
  );
}
