import { useState } from "react";
import { X, HelpCircle, BookOpen } from "lucide-react";

interface CreateDoubtPostProps {
  onClose: () => void;
  onSubmit: (data: DoubtPostData) => void;
}

export interface DoubtPostData {
  subject: string;
  title: string;
  description: string;
  tags: string[];
}

export function CreateDoubtPost({ onClose, onSubmit }: CreateDoubtPostProps) {
  const [formData, setFormData] = useState<DoubtPostData>({
    subject: "",
    title: "",
    description: "",
    tags: [],
  });

  const subjects = [
    "Data Structures",
    "Algorithms",
    "Operating Systems",
    "DBMS",
    "Computer Networks",
    "Web Development",
    "Machine Learning",
    "Calculus",
    "Probability",
    "Physics",
    "Other",
  ];

  const handleSubmit = () => {
    if (formData.subject && formData.title && formData.description) {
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
            <HelpCircle className="w-6 h-6 text-yellow-500" />
            Ask a Question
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
          {/* Subject */}
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Subject *
            </label>
            <select
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select a subject</option>
              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          {/* Question Title */}
          <div>
            <label className="block text-sm font-medium mb-2">Question Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., How do I reverse a linked list?"
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Describe your problem *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Explain your question in detail. What have you tried? What specific help do you need?"
              rows={6}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Tip: The more details you provide, the better answers you'll get!
            </p>
          </div>

          {/* Preview Card */}
          <div className="border border-border rounded-lg p-4 bg-sidebar-accent">
            <p className="text-xs text-muted-foreground mb-2">Preview</p>
            <div className="space-y-2">
              {formData.subject && (
                <span className="inline-block px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-xs">
                  {formData.subject}
                </span>
              )}
              <h4 className="font-medium text-foreground">
                {formData.title || "Your question title will appear here"}
              </h4>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {formData.description || "Your description will appear here"}
              </p>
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
            disabled={!formData.subject || !formData.title || !formData.description}
            className="px-6 py-3 rounded-xl bg-yellow-500 text-black hover:bg-yellow-500/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Post Question
          </button>
        </div>
      </div>
    </div>
  );
}
