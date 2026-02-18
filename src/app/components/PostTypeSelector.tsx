import { useState } from "react";
import { MessageSquare, Briefcase, Users, HelpCircle, BarChart3, X } from "lucide-react";
import { CreateProjectPost, ProjectPostData } from "./CreateProjectPost";
import { CreateCollaborationPost, CollaborationPostData } from "./CreateCollaborationPost";
import { CreateDoubtPost, DoubtPostData } from "./CreateDoubtPost";
import { CreatePollPost, PollPostData } from "./CreatePollPost";

interface PostTypeSelectorProps {
  onClose: () => void;
}

type PostType = "regular" | "project" | "collaboration" | "doubt" | "poll" | null;

export function PostTypeSelector({ onClose }: PostTypeSelectorProps) {
  const [selectedType, setSelectedType] = useState<PostType>(null);

  const handleProjectSubmit = (data: ProjectPostData) => {
    console.log("Project post:", data);
    // TODO: Submit to backend
    onClose();
  };

  const handleCollaborationSubmit = (data: CollaborationPostData) => {
    console.log("Collaboration post:", data);
    // TODO: Submit to backend
    onClose();
  };

  const handleDoubtSubmit = (data: DoubtPostData) => {
    console.log("Doubt post:", data);
    // TODO: Submit to backend
    onClose();
  };

  const handlePollSubmit = (data: PollPostData) => {
    console.log("Poll post:", data);
    // TODO: Submit to backend
    onClose();
  };

  // Show specific post creator if type is selected
  if (selectedType === "project") {
    return <CreateProjectPost onClose={onClose} onSubmit={handleProjectSubmit} />;
  }
  if (selectedType === "collaboration") {
    return <CreateCollaborationPost onClose={onClose} onSubmit={handleCollaborationSubmit} />;
  }
  if (selectedType === "doubt") {
    return <CreateDoubtPost onClose={onClose} onSubmit={handleDoubtSubmit} />;
  }
  if (selectedType === "poll") {
    return <CreatePollPost onClose={onClose} onSubmit={handlePollSubmit} />;
  }

  // Show post type selector
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md">
        {/* Header */}
        <div className="border-b border-border px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl md:text-2xl">What do you want to share?</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-sidebar-accent transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Post Type Options */}
        <div className="p-6 space-y-3">
          <button
            onClick={() => setSelectedType("regular")}
            className="w-full p-4 rounded-xl border border-border hover:border-primary hover:bg-sidebar-accent transition-all text-left flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium mb-1">Regular Post</h3>
              <p className="text-sm text-muted-foreground">
                Share thoughts, updates, or ask questions
              </p>
            </div>
          </button>

          <button
            onClick={() => setSelectedType("project")}
            className="w-full p-4 rounded-xl border border-border hover:border-primary hover:bg-sidebar-accent transition-all text-left flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Briefcase className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium mb-1">Project Showcase</h3>
              <p className="text-sm text-muted-foreground">
                Share your project with GitHub links and demo
              </p>
            </div>
          </button>

          <button
            onClick={() => setSelectedType("collaboration")}
            className="w-full p-4 rounded-xl border border-border hover:border-secondary hover:bg-sidebar-accent transition-all text-left flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
              <Users className="w-6 h-6 text-secondary" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium mb-1">Find Collaborators</h3>
              <p className="text-sm text-muted-foreground">
                Looking for teammates for your project
              </p>
            </div>
          </button>

          <button
            onClick={() => setSelectedType("doubt")}
            className="w-full p-4 rounded-xl border border-border hover:border-yellow-500 hover:bg-sidebar-accent transition-all text-left flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-lg bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
              <HelpCircle className="w-6 h-6 text-yellow-500" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium mb-1">Ask a Question</h3>
              <p className="text-sm text-muted-foreground">
                Get help from the community on academic doubts
              </p>
            </div>
          </button>

          <button
            onClick={() => setSelectedType("poll")}
            className="w-full p-4 rounded-xl border border-border hover:border-primary hover:bg-sidebar-accent transition-all text-left flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium mb-1">Create a Poll</h3>
              <p className="text-sm text-muted-foreground">
                Get opinions from your college community
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
