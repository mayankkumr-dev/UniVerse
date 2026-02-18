import { useState } from "react";
import { X, Users, Calendar, Briefcase } from "lucide-react";

interface CreateCollaborationPostProps {
  onClose: () => void;
  onSubmit: (data: CollaborationPostData) => void;
}

export interface CollaborationPostData {
  role: string;
  projectType: string;
  deadline: string;
  description: string;
  skillsRequired: string[];
}

export function CreateCollaborationPost({ onClose, onSubmit }: CreateCollaborationPostProps) {
  const [formData, setFormData] = useState<CollaborationPostData>({
    role: "",
    projectType: "",
    deadline: "",
    description: "",
    skillsRequired: [],
  });
  const [newSkill, setNewSkill] = useState("");

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skillsRequired.includes(newSkill.trim())) {
      setFormData({
        ...formData,
        skillsRequired: [...formData.skillsRequired, newSkill.trim()],
      });
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setFormData({
      ...formData,
      skillsRequired: formData.skillsRequired.filter((s) => s !== skill),
    });
  };

  const handleSubmit = () => {
    if (formData.role && formData.projectType) {
      onSubmit(formData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl md:text-2xl flex items-center gap-2">
            <Users className="w-6 h-6 text-secondary" />
            Find Collaborators
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-sidebar-accent transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Looking For */}
          <div>
            <label className="block text-sm font-medium mb-2">Looking for *</label>
            <input
              type="text"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              placeholder="e.g., Frontend Developer, UI Designer, Content Writer"
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Project Type */}
          <div>
            <label className="block text-sm font-medium mb-2">Project Type *</label>
            <select
              value={formData.projectType}
              onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select project type</option>
              <option value="Hackathon">Hackathon</option>
              <option value="College Project">College Project</option>
              <option value="Startup Idea">Startup Idea</option>
              <option value="Research">Research</option>
              <option value="Competition">Competition</option>
              <option value="Open Source">Open Source</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Deadline (Optional)
            </label>
            <input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Project Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your project and what you're looking for..."
              rows={4}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          {/* Skills Required */}
          <div>
            <label className="block text-sm font-medium mb-2">Skills Required</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
                placeholder="e.g., Figma, React, Video Editing"
                className="flex-1 bg-input border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                onClick={handleAddSkill}
                className="px-4 py-2 rounded-lg bg-secondary text-white hover:bg-secondary/90 transition-all"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skillsRequired.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm flex items-center gap-2"
                >
                  {skill}
                  <button onClick={() => handleRemoveSkill(skill)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-card border-t border-border px-6 py-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl border border-border hover:border-primary hover:text-primary transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!formData.role || !formData.projectType}
            className="px-6 py-3 rounded-xl bg-secondary text-white hover:bg-secondary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Post Request
          </button>
        </div>
      </div>
    </div>
  );
}
