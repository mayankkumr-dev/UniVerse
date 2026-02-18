import { PostCard } from "../components/PostCard";
import { EventCard } from "../components/EventCard";
import { PullToRefresh } from "../components/PullToRefresh";

const savedPosts = [
  {
    id: "1",
    author: { name: "Emma Johnson", username: "emmaj", college: "Stanford University" },
    content: "Just wrapped up an amazing presentation on quantum computing! 🚀",
    timestamp: "2h ago",
    likes: 234,
    comments: 45,
    image: "https://images.unsplash.com/photo-1723987135977-ae935608939e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwc3R1ZGVudHMlMjBzdHVkeWluZyUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzcxMTM0NDA3fDA&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["QuantumComputing"],
  },
];

const savedEvents = [
  {
    id: "1",
    society: { name: "Tech Innovation Society" },
    timestamp: "3h ago",
    title: "AI & Machine Learning Summit 2026",
    description: "Join us for an exciting day of tech talks and workshops.",
    image: "https://images.unsplash.com/photo-1762968269894-1d7e1ce8894e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWNoJTIwY29uZmVyZW5jZSUyMHN0YWdlJTIwZXZlbnR8ZW58MXx8fHwxNzcxMTM0NTkyfDA&ixlib=rb-4.1.0&q=80&w=1080",
    date: "Feb 22, 2026",
    time: "10:00 AM",
    location: "Main Auditorium",
    likes: 456,
    comments: 89,
    registered: 234,
  },
];

export default function SavedPage() {
  const handleRefresh = () =>
    new Promise<void>((resolve) => setTimeout(() => resolve(), 1500));

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="hidden md:block sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border p-6">
        <h2 className="text-lg font-bold text-foreground">Saved Items</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your bookmarked posts and events
        </p>
      </div>
      <div className="p-4 md:p-6 space-y-4 pb-24 md:pb-6">
        {savedPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {savedEvents.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </PullToRefresh>
  );
}
