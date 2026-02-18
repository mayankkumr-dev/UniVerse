import { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { PostTypeSelector } from "./components/PostTypeSelector";
import { DesktopStoryViewer } from "./components/DesktopStoryViewer";
import { MessagesScreen } from "./components/MessagesScreen";
import { ChatScreen } from "./components/ChatScreen";
import { PostCard } from "./components/PostCard";
import { EventCard } from "./components/EventCard";
import { CreatePost } from "./components/CreatePost";
import { TrendingWidget } from "./components/TrendingWidget";
import { SuggestedSocieties } from "./components/SuggestedSocieties";
import { UpcomingEvents } from "./components/UpcomingEvents";
import { WhoToFollow } from "./components/WhoToFollow";
import { SearchBar } from "./components/SearchBar";
import { PlacementBoard } from "./components/PlacementBoard";
import { SocietyProfile } from "./components/SocietyProfile";
import { UserProfile } from "./components/UserProfile";
import { EditProfile } from "./components/EditProfile";
import { TrendingInternships } from "./components/TrendingInternships";
import { PullToRefresh } from "./components/PullToRefresh";
import { HorizontalStoriesBar } from "./components/HorizontalStoriesBar";
import { StoryModal } from "./components/StoryModal";

// sample posts for the feed
const mockPosts = [
  {
    id: "1",
    author: {
      name: "Emma Johnson",
      username: "emmaj",
      college: "Stanford University",
    },
    content: "Just wrapped up an amazing presentation on quantum computing! The future of tech is absolutely mind-blowing 🚀\n\nShoutout to my amazing team for pulling this together!",
    timestamp: "2h ago",
    likes: 234,
    comments: 45,
    image: "https://images.unsplash.com/photo-1723987135977-ae935608939e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwc3R1ZGVudHMlMjBzdHVkeWluZyUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzcxMTM0NDA3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    tags: ["QuantumComputing", "TechTalk", "Stanford"],
  },
  {
    id: "2",
    author: {
      name: "Marcus Lee",
      username: "marcuslee",
      college: "MIT Media Lab",
    },
    content: "Looking for teammates for the upcoming hackathon! Need:\n- 1 Frontend Dev (React/Next.js)\n- 1 Backend Dev (Node/Python)\n- 1 Designer (Figma pro)\n\nDM me if interested! Let's build something awesome 💻",
    timestamp: "4h ago",
    likes: 156,
    comments: 67,
    image: "https://images.unsplash.com/photo-1638202677704-b74690bb8fa9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYWNrYXRob24lMjBjb2RpbmclMjB0ZWFtfGVufDF8fHx8MTc3MTEzNDQwN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    tags: ["Hackathon", "TeamSearch", "MIT"],
  },
  {
    id: "3",
    author: {
      name: "Sofia Rodriguez",
      username: "sofiar",
      college: "UC Berkeley",
    },
    content: "Reminder: Career fair starts tomorrow at 10 AM! Don't miss out on opportunities from Google, Microsoft, Tesla, and 50+ other companies.\n\nPro tip: Bring multiple copies of your resume and dress professionally! 👔",
    timestamp: "6h ago",
    likes: 543,
    comments: 89,
    tags: ["CareerFair", "Berkeley", "Networking"],
  },
  {
    id: "4",
    author: {
      name: "James Wilson",
      username: "jameswilson",
      college: "Harvard Business School",
    },
    content: "Finally got that internship offer from Amazon! 🎉\n\nTo everyone still searching: keep grinding, your time will come. Happy to review resumes and give interview tips - just reach out!",
    timestamp: "8h ago",
    likes: 892,
    comments: 124,
    tags: ["Internship", "Amazon", "Success"],
  },
  {
    id: "5",
    author: {
      name: "Priya Sharma",
      username: "priyasharma",
      college: "Carnegie Mellon",
    },
    content: "Who else is struggling with midterms week? 😅\n\nStudy group forming tonight at the library, 7 PM. All majors welcome! Coffee and snacks on me ☕📚",
    timestamp: "10h ago",
    likes: 412,
    comments: 78,
    tags: ["StudyGroup", "Midterms", "CMU"],
  },
];

// sample events
const mockEvents = [
  {
    id: "1",
    society: {
      name: "Tech Innovation Society",
    },
    timestamp: "3h ago",
    title: "AI & Machine Learning Summit 2026",
    description: "Join us for an exciting day of tech talks, workshops, and networking with industry leaders.",
    image: "https://images.unsplash.com/photo-1762968269894-1d7e1ce8894e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWNoJTIwY29uZmVyZW5jZSUyMHN0YWdlJTIwZXZlbnR8ZW58MXx8fHwxNzcxMTM0NTkyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "Feb 22, 2026",
    time: "10:00 AM",
    location: "Main Auditorium",
    likes: 456,
    comments: 89,
    registered: 234,
  },
  {
    id: "2",
    society: {
      name: "Music Club IPU",
    },
    timestamp: "5h ago",
    title: "Spring Fest Concert Night",
    description: "Experience an unforgettable evening of live music featuring top college bands and special guest performers!",
    image: "https://images.unsplash.com/photo-1672841821756-fc04525771c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGNvbmNlcnQlMjBmZXN0aXZhbCUyMGNyb3dkfGVufDF8fHx8MTc3MTA5NzgwM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "Feb 28, 2026",
    time: "6:00 PM",
    location: "Open Air Theatre",
    likes: 892,
    comments: 156,
    registered: 567,
  },
  {
    id: "3",
    society: {
      name: "Cultural Society",
    },
    timestamp: "1d ago",
    title: "Traditional Dance Showcase",
    description: "Celebrate diversity with performances from various cultural dance forms from around the world.",
    image: "https://images.unsplash.com/photo-1761229661385-7e19a38488c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdWx0dXJhbCUyMGRhbmNlJTIwcGVyZm9ybWFuY2UlMjBzdGFnZXxlbnwxfHx8fDE3NzEwMzcwMzB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "Mar 5, 2026",
    time: "5:00 PM",
    location: "Campus Plaza",
    likes: 345,
    comments: 67,
    registered: 178,
  },
];

const mockSociety = {
  name: "The Coding Club",
  coverImage: "https://images.unsplash.com/photo-1614081989290-bcdba07cd9d3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21wdXRlciUyMHNjaWVuY2UlMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc3MTA2ODYyMXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  description: "Empowering students to excel in coding, software development, and competitive programming. We host workshops, hackathons, and coding competitions throughout the year.",
  members: 1234,
  eventsHosted: 45,
  rating: "4.8/5.0",
  founded: "2018",
  location: "IPU Main Campus",
  email: "codingclub@ipu.ac.in",
  website: "codingclub.ipu.ac.in",
};

const mockUserProfile = {
  id: "user_001",
  username: "rahulsharma",
  fullName: "Rahul Sharma",
  batch: "2027",
  college: "MAIT",
  branch: "CSE",
  bio: "Aspiring AI Engineer | Building @UniVerse | Open Source Enthusiast",
  avatarUrl: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400",
  coverUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200",
  connections: 250,
  posts: 42,
  followers: 1247,
  following: 350,
  badges: [
    { text: "MAIT Student", type: "verified", color: "blue" },
    { text: "Tech Lead @ IOSD", type: "role", color: "purple" },
    { text: "5-Star Coder", type: "achievement", color: "yellow" },
  ],
  skills: ["NextJS", "React", "Python", "Machine Learning", "Figma", "Public Speaking", "Leadership"],
  projects: [
    {
      id: "proj_1",
      name: "UniVerse - Campus Social Network",
      description: "A Gen-Z focused social platform for college students combining Instagram-style feeds, LinkedIn placement boards, and society profiles.",
      techStack: ["React", "TypeScript", "Tailwind", "Supabase"],
      githubUrl: "https://github.com/example/universe",
      demoUrl: "https://universe-demo.com",
      image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800",
    },
    {
      id: "proj_2",
      name: "AI Study Assistant",
      description: "Smart study companion that helps students organize notes, create flashcards, and get AI-powered explanations.",
      techStack: ["Python", "OpenAI", "Flask", "React"],
      githubUrl: "https://github.com/example/ai-study",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",
    },
  ],
  societies: [
    {
      name: "IOSD (International Organization of Software Developers)",
      role: "Tech Lead",
      logo: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=200",
    },
    {
      name: "The Coding Club",
      role: "Core Member",
      logo: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=200",
    },
  ],
  linkedinUrl: "https://linkedin.com/in/rahulsharma",
  githubUrl: "https://github.com/rahulsharma",
  email: "rahul.sharma@mait.ac.in",
};

const mockStories = [
  {
    id: "story_1",
    user: {
      name: "IEEE MAIT",
      username: "ieeemait",
      avatar: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=200",
    },
    type: "official" as const,
    viewed: false,
    isUrgent: true,
    thumbnail: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400",
  },
  {
    id: "story_2",
    user: {
      name: "Tandav Dance Crew",
      username: "tandavdance",
      avatar: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=200",
    },
    type: "official" as const,
    viewed: false,
    isUrgent: false,
    thumbnail: "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=400",
  },
  {
    id: "story_3",
    user: {
      name: "Priya S.",
      username: "priyasharma",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
    },
    type: "student" as const,
    viewed: false,
    isUrgent: false,
    thumbnail: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400",
  },
  {
    id: "story_4",
    user: {
      name: "Arjun M.",
      username: "arjunmalhotra",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
    },
    type: "student" as const,
    viewed: true,
    isUrgent: false,
    thumbnail: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=400",
  },
];

const mockStoryContent = [
  {
    id: "story_1",
    user: {
      name: "IEEE MAIT",
      username: "ieeemait",
      avatar: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=200",
    },
    media: {
      type: "image" as const,
      url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1080",
    },
    timestamp: "2h",
    link: {
      text: "Register for Hackathon",
      url: "https://example.com/hackathon",
      icon: "link",
    },
  },
  {
    id: "story_2",
    user: {
      name: "Tandav Dance Crew",
      username: "tandavdance",
      avatar: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=200",
    },
    media: {
      type: "image" as const,
      url: "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=1080",
    },
    timestamp: "4h",
    link: {
      text: "Get Event Tickets",
      url: "https://example.com/tickets",
      icon: "link",
    },
  },
  {
    id: "story_3",
    user: {
      name: "Priya S.",
      username: "priyasharma",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
    },
    media: {
      type: "image" as const,
      url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1080",
    },
    timestamp: "6h",
  },
  {
    id: "story_4",
    user: {
      name: "Arjun M.",
      username: "arjunmalhotra",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
    },
    media: {
      type: "image" as const,
      url: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=1080",
    },
    timestamp: "8h",
  },
];

// ig-style stories for desktop
const mockInstagramStories = [
  {
    id: "insta_story_1",
    userId: "himanshu_lekh",
    username: "himanshulekh",
    avatarUrl: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=200",
    imageUrl: "https://images.unsplash.com/photo-1600701572197-796540c92a7a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYW5kaSUyMGJ1bGwlMjBzdGF0dWUlMjBuaWdodCUyMGlsbHVtaW5hdGVkfGVufDF8fHx8MTc3MTE0MjEwNHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    caption: "World's First Love Marriage 🌸🔱",
    timestamp: "3 h",
    hasGradientRing: true,
  },
  {
    id: "insta_story_2",
    userId: "aniketh_25",
    username: "aniketh_25_",
    avatarUrl: "https://images.unsplash.com/photo-1758598305593-7c12d15687be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMG1hbiUyMGdsYXNzZXMlMjBzZWxmaWUlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzExNDIxMDV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    imageUrl: "https://images.unsplash.com/photo-1758598305593-7c12d15687be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMG1hbiUyMGdsYXNzZXMlMjBzZWxmaWUlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzExNDIxMDV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    caption: "Happy Birthday bbg 🎉",
    timestamp: "5 h",
    hasGradientRing: true,
  },
  {
    id: "insta_story_3",
    userId: "arjun_1010",
    username: "arjun..._1010",
    avatarUrl: "https://images.unsplash.com/photo-1579454905046-339b3913f937?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW4lMjBncmF5c2NhbGUlMjBwb3J0cmFpdCUyMHNlcmlvdXN8ZW58MXx8fHwxNzcxMTQyMTA1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    imageUrl: "https://images.unsplash.com/photo-1579454905046-339b3913f937?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW4lMjBncmF5c2NhbGUlMjBwb3J0cmFpdCUyMHNlcmlvdXN8ZW58MXx8fHwxNzcxMTQyMTA1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    caption: "Happy Valentine's...",
    timestamp: "7 h",
    hasGradientRing: true,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [showPostTypeSelector, setShowPostTypeSelector] = useState(false);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [showInstagramViewer, setShowInstagramViewer] = useState(false);
  const [activeChatUser, setActiveChatUser] = useState<{
    name: string;
    avatar: string;
    isOnline?: boolean;
  } | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // check screen size
  useEffect(() => {
    const checkIsDesktop = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    
    checkIsDesktop();
    window.addEventListener("resize", checkIsDesktop);
    
    return () => window.removeEventListener("resize", checkIsDesktop);
  }, []);

  // arrow keys + esc for story navigation
  useEffect(() => {
    if (!activeStoryId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseStory();
      } else if (e.key === "ArrowRight") {
        if (isDesktop) {
          handleNextUser();
        } else {
          handleNextStory();
        }
      } else if (e.key === "ArrowLeft") {
        if (isDesktop) {
          handlePreviousUser();
        } else {
          handlePreviousStory();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeStoryId, currentStoryIndex, isDesktop]);

  const handleRefresh = async () => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        console.log("Refreshing feed...");
        resolve();
      }, 1500);
    });
  };

  const handleStoryClick = (storyId: string) => {
    const storyIdx = mockStoryContent.findIndex((s) => s.id === storyId);
    if (storyIdx !== -1) {
      setActiveStoryId(storyId);
      setCurrentStoryIndex(storyIdx);
    }
  };

  const handleAddStory = () => {
    console.log("Add story clicked");
    // TODO: story creation modal
  };

  const handleNextStory = () => {
    if (currentStoryIndex < mockStoryContent.length - 1) {
      const nextIdx = currentStoryIndex + 1;
      setCurrentStoryIndex(nextIdx);
      setActiveStoryId(mockStoryContent[nextIdx].id);
    } else {
      setActiveStoryId(null);
    }
  };

  const handlePreviousStory = () => {
    if (currentStoryIndex > 0) {
      const prevIdx = currentStoryIndex - 1;
      setCurrentStoryIndex(prevIdx);
      setActiveStoryId(mockStoryContent[prevIdx].id);
    }
  };

  const handleNextUser = () => {
    if (currentStoryIndex < mockStoryContent.length - 1) {
      const nextIdx = currentStoryIndex + 1;
      setCurrentStoryIndex(nextIdx);
      setActiveStoryId(mockStoryContent[nextIdx].id);
    }
  };

  const handlePreviousUser = () => {
    if (currentStoryIndex > 0) {
      const prevIdx = currentStoryIndex - 1;
      setCurrentStoryIndex(prevIdx);
      setActiveStoryId(mockStoryContent[prevIdx].id);
    }
  };

  const handleCloseStory = () => {
    setActiveStoryId(null);
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case "home": return "UniVerse";
      case "search": return "Explore";
      case "placements": return "Jobs";
      case "societies": return "Societies";
      case "saved": return "Saved";
      case "profile": return "Profile";
      default: return "UniVerse";
    }
  };

  // tab content
  const renderCenterContent = () => {
    switch (activeTab) {
      case "home":
        return (
          <PullToRefresh onRefresh={handleRefresh}>
            {/* Horizontal Stories Bar - Top of Feed */}
            <HorizontalStoriesBar
              stories={mockStories}
              onStoryClick={handleStoryClick}
              onCreateStory={handleAddStory}
            />

            <div className="pb-24 md:pb-6 space-y-4 md:space-y-6">
            {/* What's on your mind */}
              <div className="hidden md:block">
                <CreatePost />
              </div>

              {/* posts + events */}
              <div className="space-y-4">
                {mockPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
                {mockEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>

              {/* load more */}
              <div className="flex justify-center py-4">
                <button className="px-6 py-3 rounded-xl border border-border text-muted-foreground hover:border-primary hover:text-primary transition-all">
                  Load More Posts
                </button>
              </div>
            </div>
          </PullToRefresh>
        );

      case "chat":
        if (activeChatUser) {
          return (
            <ChatScreen
              user={activeChatUser}
              chatId={activeChatId || undefined}
              onBack={() => { setActiveChatUser(null); setActiveChatId(null); }}
            />
          );
        }
        return (
          <MessagesScreen
            onBack={() => setActiveTab("home")}
            onChatClick={(user, threadId) => { setActiveChatUser(user); setActiveChatId(threadId); }}
          />
        );

      case "search":
        return (
          <PullToRefresh onRefresh={handleRefresh}>
            <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border p-4 md:p-6 space-y-4">
              <div className="hidden md:block">
                <h2>Explore</h2>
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

      case "placements":
        return (
          <PullToRefresh onRefresh={handleRefresh}>
            <div className="hidden md:block sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border p-6">
              <h2>Placement & Internships</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Find your dream opportunity
              </p>
            </div>
            <div className="p-4 md:p-6 pb-24 md:pb-6">
              <PlacementBoard />
            </div>
          </PullToRefresh>
        );

      case "societies":
        return (
          <PullToRefresh onRefresh={handleRefresh}>
            <div className="p-4 md:p-6 pb-24 md:pb-6">
              <SocietyProfile society={mockSociety} />
            </div>
          </PullToRefresh>
        );

      case "profile":
        return (
          <PullToRefresh onRefresh={handleRefresh}>
            <div className="pb-24 md:pb-6">
              <UserProfile user={mockUserProfile} isOwnProfile={true} />
            </div>
          </PullToRefresh>
        );

      case "saved":
        return (
          <PullToRefresh onRefresh={handleRefresh}>
            <div className="hidden md:block sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border p-6">
              <h2>Saved Items</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Your bookmarked posts and events
              </p>
            </div>
            <div className="p-4 md:p-6 space-y-4 pb-24 md:pb-6">
              {mockPosts.slice(0, 2).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
              {mockEvents.slice(0, 1).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </PullToRefresh>
        );

      case "profile-edit":
        return (
          <div className="pb-24 md:pb-6">
            <EditProfile
              user={{
                fullName: mockUserProfile.fullName,
                username: mockUserProfile.username,
                bio: mockUserProfile.bio,
                college: mockUserProfile.college,
                batch: mockUserProfile.batch,
                avatarUrl: mockUserProfile.avatarUrl,
                coverUrl: mockUserProfile.coverUrl,
                linkedinUrl: mockUserProfile.linkedinUrl,
                githubUrl: mockUserProfile.githubUrl,
                skills: mockUserProfile.skills,
              }}
              onSave={() => setActiveTab("profile")}
            />
          </div>
        );

      default:
        return (
          <>
            <div className="hidden md:block sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border p-6">
              <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Coming soon
              </p>
            </div>
            <div className="p-4 md:p-6 text-center py-20 pb-24 md:pb-20">
              <p className="text-muted-foreground">This section is under development</p>
            </div>
          </>
        );
    }
  };

  // sidebar widgets change based on tab
  const renderRightSidebar = () => {
    switch (activeTab) {
      case "home":
        return (
          <>
            <TrendingWidget />
            <SuggestedSocieties />
          </>
        );

      case "search":
        return (
          <>
            <TrendingWidget />
            <WhoToFollow />
          </>
        );

      case "placements":
        return (
          <>
            <TrendingInternships />
            <UpcomingEvents />
          </>
        );

      case "societies":
      case "profile":
        return (
          <>
            <SuggestedSocieties />
            <UpcomingEvents />
          </>
        );

      case "saved":
        return (
          <>
            <TrendingWidget />
            <SuggestedSocieties />
          </>
        );

      default:
        return (
          <>
            <UpcomingEvents />
            <WhoToFollow />
          </>
        );
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onCreatePost={() => setShowPostTypeSelector(true)}
      pageTitle={getPageTitle()}
      rightSidebar={renderRightSidebar()}
    >
      {/* Center Content */}
      {renderCenterContent()}

      {/* post type picker */}
      {showPostTypeSelector && (
        <PostTypeSelector onClose={() => setShowPostTypeSelector(false)} />
      )}

      {/* Story Viewer */}
      {activeStoryId && mockStoryContent[currentStoryIndex] && (
        <StoryModal
          story={mockStoryContent[currentStoryIndex]}
          totalSegments={mockStoryContent.length}
          currentSegment={currentStoryIndex}
          onClose={handleCloseStory}
          onNext={handleNextStory}
          onPrevious={handlePreviousStory}
          hasNext={currentStoryIndex < mockStoryContent.length - 1}
          hasPrevious={currentStoryIndex > 0}
        />
      )}

      {/* desktop story viewer (ig style) */}
      {showInstagramViewer && (
        <DesktopStoryViewer
          stories={mockInstagramStories}
          initialStoryIndex={0}
          onClose={() => setShowInstagramViewer(false)}
        />
      )}
    </Layout>
  );
}