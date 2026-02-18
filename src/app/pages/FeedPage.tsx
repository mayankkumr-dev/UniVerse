import { useState, useEffect } from "react";
import { PostCard } from "../components/PostCard";
import { EventCard } from "../components/EventCard";
import { CreatePost } from "../components/CreatePost";
import { PullToRefresh } from "../components/PullToRefresh";
import { HorizontalStoriesBar } from "../components/HorizontalStoriesBar";
import { StoryModal } from "../components/StoryModal";
import { DesktopStoryViewer } from "../components/DesktopStoryViewer";

// TODO: replace with real supabase queries

const mockPosts = [
  {
    id: "1",
    author: { name: "Emma Johnson", username: "emmaj", college: "Stanford University" },
    content: "Just wrapped up an amazing presentation on quantum computing! The future of tech is absolutely mind-blowing 🚀\n\nShoutout to my amazing team for pulling this together!",
    timestamp: "2h ago",
    likes: 234,
    comments: 45,
    image: "https://images.unsplash.com/photo-1723987135977-ae935608939e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwc3R1ZGVudHMlMjBzdHVkeWluZyUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzcxMTM0NDA3fDA&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["QuantumComputing", "TechTalk", "Stanford"],
  },
  {
    id: "2",
    author: { name: "Marcus Lee", username: "marcuslee", college: "MIT Media Lab" },
    content: "Looking for teammates for the upcoming hackathon! Need:\n- 1 Frontend Dev (React/Next.js)\n- 1 Backend Dev (Node/Python)\n- 1 Designer (Figma pro)\n\nDM me if interested! Let's build something awesome 💻",
    timestamp: "4h ago",
    likes: 156,
    comments: 67,
    image: "https://images.unsplash.com/photo-1638202677704-b74690bb8fa9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWNrYXRob24lMjBjb2RpbmclMjB0ZWFtfGVufDF8fHx8MTc3MTEzNDQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["Hackathon", "TeamSearch", "MIT"],
  },
  {
    id: "3",
    author: { name: "Sofia Rodriguez", username: "sofiar", college: "UC Berkeley" },
    content: "Reminder: Career fair starts tomorrow at 10 AM! Don't miss out on opportunities from Google, Microsoft, Tesla, and 50+ other companies.\n\nPro tip: Bring multiple copies of your resume and dress professionally! 👔",
    timestamp: "6h ago",
    likes: 543,
    comments: 89,
    tags: ["CareerFair", "Berkeley", "Networking"],
  },
  {
    id: "4",
    author: { name: "James Wilson", username: "jameswilson", college: "Harvard Business School" },
    content: "Finally got that internship offer from Amazon! 🎉\n\nTo everyone still searching: keep grinding, your time will come. Happy to review resumes and give interview tips - just reach out!",
    timestamp: "8h ago",
    likes: 892,
    comments: 124,
    tags: ["Internship", "Amazon", "Success"],
  },
  {
    id: "5",
    author: { name: "Priya Sharma", username: "priyasharma", college: "Carnegie Mellon" },
    content: "Who else is struggling with midterms week? 😅\n\nStudy group forming tonight at the library, 7 PM. All majors welcome! Coffee and snacks on me ☕📚",
    timestamp: "10h ago",
    likes: 412,
    comments: 78,
    tags: ["StudyGroup", "Midterms", "CMU"],
  },
];

const mockEvents = [
  {
    id: "1",
    society: { name: "Tech Innovation Society" },
    timestamp: "3h ago",
    title: "AI & Machine Learning Summit 2026",
    description: "Join us for an exciting day of tech talks, workshops, and networking with industry leaders.",
    image: "https://images.unsplash.com/photo-1762968269894-1d7e1ce8894e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWNoJTIwY29uZmVyZW5jZSUyMHN0YWdlJTIwZXZlbnR8ZW58MXx8fHwxNzcxMTM0NTkyfDA&ixlib=rb-4.1.0&q=80&w=1080",
    date: "Feb 22, 2026",
    time: "10:00 AM",
    location: "Main Auditorium",
    likes: 456,
    comments: 89,
    registered: 234,
  },
  {
    id: "2",
    society: { name: "Music Club IPU" },
    timestamp: "5h ago",
    title: "Spring Fest Concert Night",
    description: "Experience an unforgettable evening of live music featuring top college bands and special guest performers!",
    image: "https://images.unsplash.com/photo-1672841821756-fc04525771c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGNvbmNlcnQlMjBmZXN0aXZhbCUyMGNyb3dkfGVufDF8fHx8MTc3MTA5NzgwM3ww&ixlib=rb-4.1.0&q=80&w=1080",
    date: "Feb 28, 2026",
    time: "6:00 PM",
    location: "Open Air Theatre",
    likes: 892,
    comments: 156,
    registered: 567,
  },
  {
    id: "3",
    society: { name: "Cultural Society" },
    timestamp: "1d ago",
    title: "Traditional Dance Showcase",
    description: "Celebrate diversity with performances from various cultural dance forms from around the world.",
    image: "https://images.unsplash.com/photo-1761229661385-7e19a38488c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdWx0dXJhbCUyMGRhbmNlJTIwcGVyZm9ybWFuY2UlMjBzdGFnZXxlbnwxfHx8fDE3NzEwMzcwMzB8MA&ixlib=rb-4.1.0&q=80&w=1080",
    date: "Mar 5, 2026",
    time: "5:00 PM",
    location: "Campus Plaza",
    likes: 345,
    comments: 67,
    registered: 178,
  },
];

const mockStories = [
  { id: "story_1", user: { name: "IEEE MAIT", username: "ieeemait", avatar: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=200" }, type: "official" as const, viewed: false, isUrgent: true, thumbnail: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400" },
  { id: "story_2", user: { name: "Tandav Dance Crew", username: "tandavdance", avatar: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=200" }, type: "official" as const, viewed: false, isUrgent: false, thumbnail: "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=400" },
  { id: "story_3", user: { name: "Priya S.", username: "priyasharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200" }, type: "student" as const, viewed: false, isUrgent: false, thumbnail: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400" },
  { id: "story_4", user: { name: "Arjun M.", username: "arjunmalhotra", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" }, type: "student" as const, viewed: true, isUrgent: false, thumbnail: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=400" },
];

const mockStoryContent = [
  { id: "story_1", user: { name: "IEEE MAIT", username: "ieeemait", avatar: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=200" }, media: { type: "image" as const, url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1080" }, timestamp: "2h", link: { text: "Register for Hackathon", url: "https://example.com/hackathon", icon: "link" } },
  { id: "story_2", user: { name: "Tandav Dance Crew", username: "tandavdance", avatar: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=200" }, media: { type: "image" as const, url: "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=1080" }, timestamp: "4h", link: { text: "Get Event Tickets", url: "https://example.com/tickets", icon: "link" } },
  { id: "story_3", user: { name: "Priya S.", username: "priyasharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200" }, media: { type: "image" as const, url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1080" }, timestamp: "6h" },
  { id: "story_4", user: { name: "Arjun M.", username: "arjunmalhotra", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" }, media: { type: "image" as const, url: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=1080" }, timestamp: "8h" },
];

export default function FeedPage() {
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!activeStoryId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveStoryId(null);
      else if (e.key === "ArrowRight") handleNextStory();
      else if (e.key === "ArrowLeft") handlePreviousStory();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeStoryId, currentStoryIndex, isDesktop]);

  const handleRefresh = () =>
    new Promise<void>((resolve) => setTimeout(() => resolve(), 1500));

  const handleStoryClick = (storyId: string) => {
    const idx = mockStoryContent.findIndex((s) => s.id === storyId);
    if (idx !== -1) {
      setActiveStoryId(storyId);
      setCurrentStoryIndex(idx);
    }
  };

  const handleNextStory = () => {
    if (currentStoryIndex < mockStoryContent.length - 1) {
      const next = currentStoryIndex + 1;
      setCurrentStoryIndex(next);
      setActiveStoryId(mockStoryContent[next].id);
    } else {
      setActiveStoryId(null);
    }
  };

  const handlePreviousStory = () => {
    if (currentStoryIndex > 0) {
      const prev = currentStoryIndex - 1;
      setCurrentStoryIndex(prev);
      setActiveStoryId(mockStoryContent[prev].id);
    }
  };

  return (
    <>
      <PullToRefresh onRefresh={handleRefresh}>
        <HorizontalStoriesBar
          stories={mockStories}
          onStoryClick={handleStoryClick}
          onCreateStory={() => console.log("Add story")}
        />

        <div className="pb-24 md:pb-6 space-y-4 md:space-y-6">
          <div className="hidden md:block">
            <CreatePost />
          </div>

          <div className="space-y-4">
            {mockPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {mockEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          <div className="flex justify-center py-4">
            <button className="px-6 py-3 rounded-xl border border-border text-muted-foreground hover:border-primary hover:text-primary transition-all">
              Load More Posts
            </button>
          </div>
        </div>
      </PullToRefresh>

      {activeStoryId && mockStoryContent[currentStoryIndex] && (
        <StoryModal
          story={mockStoryContent[currentStoryIndex]}
          totalSegments={mockStoryContent.length}
          currentSegment={currentStoryIndex}
          onClose={() => setActiveStoryId(null)}
          onNext={handleNextStory}
          onPrevious={handlePreviousStory}
          hasNext={currentStoryIndex < mockStoryContent.length - 1}
          hasPrevious={currentStoryIndex > 0}
        />
      )}
    </>
  );
}
