import { useState } from "react";
import { useNavigate } from "react-router";
import { 
  MapPin, 
  Calendar, 
  Link as LinkIcon, 
  Github, 
  Linkedin, 
  Mail,
  Award,
  Briefcase,
  ExternalLink,
  Grid3x3,
  Bookmark,
  MessageSquare,
  GraduationCap,
  Code2,
  Users
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
// EditProfile is now a standalone page at /profile/edit

interface UserProfileData {
  id: string;
  username: string;
  fullName: string;
  batch: string;
  college: string;

  collegeFullName?: string;
  branch: string;
  bio: string;
  avatarUrl?: string;
  coverUrl?: string;
  connections: number;
  posts: number;
  followers: number;
  following: number;
  badges: Array<{
    text: string;
    type: "verified" | "role" | "achievement";
    color: string;
  }>;
  skills: string[];
  projects: Array<{
    id: string;
    name: string;
    description: string;
    techStack: string[];
    githubUrl?: string;
    demoUrl?: string;
    image?: string;
  }>;
  societies: Array<{
    name: string;
    role: string;
    logo?: string;
  }>;
  linkedinUrl?: string;
  githubUrl?: string;
  email?: string;
}

interface UserProfileProps {
  user: UserProfileData;
  isOwnProfile?: boolean;
}

export function UserProfile({ user, isOwnProfile = false }: UserProfileProps) {
  const [activeTab, setActiveTab] = useState<"posts" | "media" | "saved">("posts");
  const navigate = useNavigate();

  const getBadgeColor = (type: string) => {
    switch (type) {
      case "verified": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "role": return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      case "achievement": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      default: return "bg-primary/10 text-primary border-primary/20";
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Section A: Identity Header */}
      <div className="bg-card border border-border rounded-xl overflow-hidden backdrop-blur-sm">
        {/* Cover Photo */}
        <div className="relative h-40 md:h-56 bg-gradient-to-br from-primary via-secondary to-purple-600">
          {user.coverUrl && (
            <img
              src={user.coverUrl}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Profile Info */}
        <div className="relative px-4 md:px-8 pb-4 md:pb-6">
          {/* Avatar overlapping cover */}
          <div className="absolute -top-16 md:-top-20 left-4 md:left-8">
            <Avatar className="w-28 h-28 md:w-40 md:h-40 border-4 border-background">
              <AvatarImage src={user.avatarUrl} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-2xl md:text-4xl">
                {user.fullName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="pt-14 md:pt-24">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="flex-1">
                {/* Name & Class Year */}
                <h1 className="text-2xl md:text-3xl mb-1 font-bold">
                  {user.fullName}
                  {user.batch && (
                    <span className="text-muted-foreground font-normal"> | Class of {user.batch}</span>
                  )}
                </h1>

                {/* College Full Name */}
                {(user.collegeFullName || user.college) && (
                  <p className="text-sm md:text-base text-muted-foreground mb-3 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4" />
                    {user.collegeFullName || user.college}
                  </p>
                )}

                {/* Badges */}
                {user.badges.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                  {user.badges.map((badge, index) => (
                    <span
                      key={index}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 ${getBadgeColor(badge.type)}`}
                    >
                      {badge.type === "verified" && <Award className="w-3.5 h-3.5" />}
                      {badge.text}
                    </span>
                  ))}
                  </div>
                )}

                {/* One-line Bio */}
                {user.bio && (
                  <p className="text-base md:text-lg text-foreground mb-4">{user.bio}</p>
                )}

                {/* Social Connection Stats */}
                <div className="flex items-center gap-6 md:gap-8 py-4 mb-4 border-y border-border">
                  {/* Posts */}
                  <div className="flex flex-col items-center">
                    <span className="text-lg font-bold text-foreground">
                      {user.posts}
                    </span>
                    <span className="text-sm text-muted-foreground">Posts</span>
                  </div>

                  {/* Followers - Clickable */}
                  <button
                    onClick={() => console.log('Show followers modal')}
                    className="flex flex-col items-center hover:opacity-80 transition-opacity"
                  >
                    <span className="text-lg font-bold text-foreground">
                      {user.followers >= 1000
                        ? `${(user.followers / 1000).toFixed(1)}k`
                        : user.followers}
                    </span>
                    <span className="text-sm text-muted-foreground">Followers</span>
                  </button>

                  {/* Following - Clickable */}
                  <button
                    onClick={() => console.log('Show following modal')}
                    className="flex flex-col items-center hover:opacity-80 transition-opacity"
                  >
                    <span className="text-lg font-bold text-foreground">
                      {user.following >= 1000
                        ? `${(user.following / 1000).toFixed(1)}k`
                        : user.following}
                    </span>
                    <span className="text-sm text-muted-foreground">Following</span>
                  </button>
                </div>

                {/* Info */}
                <div className="flex flex-wrap gap-3 md:gap-4 text-xs md:text-sm text-muted-foreground">
                  {(user.college || user.branch) && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      <span>
                        {user.college}
                        {user.branch ? ` · ${user.branch}` : ""}
                      </span>
                    </div>
                  )}
                </div>

                {/* Social Links */}
                <div className="flex items-center gap-3 mt-4">
                  {user.linkedinUrl && (
                    <a
                      href={user.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-sidebar-accent hover:bg-primary/20 text-primary transition-all"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                  )}
                  {user.githubUrl && (
                    <a
                      href={user.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-sidebar-accent hover:bg-primary/20 text-primary transition-all"
                    >
                      <Github className="w-5 h-5" />
                    </a>
                  )}
                  {user.email && (
                    <a
                      href={`mailto:${user.email}`}
                      className="p-2 rounded-lg bg-sidebar-accent hover:bg-primary/20 text-primary transition-all"
                    >
                      <Mail className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>

              {!isOwnProfile && (
                <div className="flex flex-col md:flex-row gap-2">
                  <button className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all min-h-[48px]">
                    Connect
                  </button>
                  <button className="px-6 py-3 rounded-xl border border-border hover:border-primary hover:text-primary transition-all min-h-[48px]">
                    Message
                  </button>
                </div>
              )}

              {isOwnProfile && (
                <button
                  onClick={() => navigate("/profile/edit")}
                  className="px-6 py-3 rounded-xl border border-border hover:border-primary hover:text-primary transition-all min-h-[48px]"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section B: Proof of Work */}
      <div className="bg-card border border-border rounded-xl p-4 md:p-6 backdrop-blur-sm">
        <h3 className="text-lg md:text-xl mb-4 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary" />
          Projects Showcase
        </h3>
        
        <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <div className="flex gap-4 pb-2">
            {user.projects.map((project) => (
              <div
                key={project.id}
                className="flex-shrink-0 w-72 md:w-80 bg-sidebar-accent border border-border rounded-xl p-4 hover:border-primary transition-all"
              >
                {project.image && (
                  <div className="aspect-video bg-muted rounded-lg mb-3 overflow-hidden">
                    <img src={project.image} alt={project.name} className="w-full h-full object-cover" />
                  </div>
                )}
                
                <h4 className="font-medium text-foreground mb-2">{project.name}</h4>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{project.description}</p>
                
                {/* Tech Stack Icons */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {project.techStack.map((tech, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                
                {/* Links */}
                <div className="flex gap-2">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-3 py-2 rounded-lg border border-border hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Github className="w-4 h-4" />
                      Code
                    </a>
                  )}
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Demo
                    </a>
                  )}
                </div>
              </div>
            ))}
            
            {user.projects.length === 0 && (
              <div className="w-full text-center py-8 text-muted-foreground">
                <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No projects added yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Skills Matrix — only show if skills exist */}
      {user.skills.length > 0 ? (
        <div className="bg-card border border-border rounded-xl p-4 md:p-6 backdrop-blur-sm">
          <h3 className="text-lg md:text-xl mb-4 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-primary" />
            Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {user.skills.map((skill, index) => (
              <span
                key={index}
                className="px-4 py-2 rounded-lg bg-sidebar-accent border border-border hover:border-primary hover:text-primary transition-all cursor-pointer text-sm"
              >
                #{skill}
              </span>
            ))}
          </div>
        </div>
      ) : isOwnProfile ? (
        <div className="bg-card border border-border rounded-xl p-4 md:p-6 backdrop-blur-sm">
          <h3 className="text-lg md:text-xl mb-4 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-primary" />
            Skills
          </h3>
          <div className="text-center py-6 text-muted-foreground">
            <Code2 className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No skills added yet</p>
          </div>
        </div>
      ) : null}

      {/* Societies — only show if societies exist */}
      {user.societies.length > 0 ? (
        <div className="bg-card border border-border rounded-xl p-4 md:p-6 backdrop-blur-sm">
          <h3 className="text-lg md:text-xl mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Societies & Clubs
          </h3>
          <div className="space-y-3">
            {user.societies.map((society, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 rounded-lg bg-sidebar-accent border border-border hover:border-primary transition-all"
              >
                <Avatar className="w-12 h-12">
                  <AvatarImage src={society.logo} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                    {society.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-medium text-foreground">{society.name}</h4>
                  <p className="text-sm text-muted-foreground">{society.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : isOwnProfile ? (
        <div className="bg-card border border-border rounded-xl p-4 md:p-6 backdrop-blur-sm">
          <h3 className="text-lg md:text-xl mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Societies & Clubs
          </h3>
          <div className="text-center py-6 text-muted-foreground">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No societies or clubs added yet</p>
          </div>
        </div>
      ) : null}

      {/* Section C: Activity Tabs */}
      <div className="bg-card border border-border rounded-xl overflow-hidden backdrop-blur-sm">
        {/* Tabs */}
        <div className="border-b border-border px-4 md:px-6 overflow-x-auto">
          <div className="flex gap-4 md:gap-8 min-w-max">
            <button
              onClick={() => setActiveTab("posts")}
              className={`py-3 md:py-4 border-b-2 transition-colors flex items-center gap-2 text-sm md:text-base ${
                activeTab === "posts"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Posts
            </button>
            <button
              onClick={() => setActiveTab("media")}
              className={`py-3 md:py-4 border-b-2 transition-colors flex items-center gap-2 text-sm md:text-base ${
                activeTab === "media"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Grid3x3 className="w-4 h-4" />
              Media
            </button>
            {isOwnProfile && (
              <button
                onClick={() => setActiveTab("saved")}
                className={`py-3 md:py-4 border-b-2 transition-colors flex items-center gap-2 text-sm md:text-base ${
                  activeTab === "saved"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Bookmark className="w-4 h-4" />
                Saved
              </button>
            )}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-4 md:p-6 min-h-[300px]">
          {activeTab === "posts" && (
            <div className="text-center py-12 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Posts will appear here</p>
            </div>
          )}

          {activeTab === "media" && (
            <div className="text-center py-12 text-muted-foreground">
              <Grid3x3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Media will appear here</p>
            </div>
          )}

          {activeTab === "saved" && (
            <div className="text-center py-12 text-muted-foreground">
              <Bookmark className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Saved items will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}