import { useState } from "react";
import { X, Plus, BarChart3 } from "lucide-react";

interface CreatePollPostProps {
  onClose: () => void;
  onSubmit: (data: PollPostData) => void;
}

export interface PollPostData {
  question: string;
  options: string[];
  duration: number;
}

export function CreatePollPost({ onClose, onSubmit }: CreatePollPostProps) {
  const [formData, setFormData] = useState<PollPostData>({
    question: "",
    options: ["", ""],
    duration: 24,
  });

  const handleAddOption = () => {
    if (formData.options.length < 6) {
      setFormData({
        ...formData,
        options: [...formData.options, ""],
      });
    }
  };

  const handleRemoveOption = (index: number) => {
    if (formData.options.length > 2) {
      setFormData({
        ...formData,
        options: formData.options.filter((_, i) => i !== index),
      });
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({
      ...formData,
      options: newOptions,
    });
  };

  const handleSubmit = () => {
    const filledOptions = formData.options.filter((opt) => opt.trim());
    if (formData.question && filledOptions.length >= 2) {
      onSubmit({
        ...formData,
        options: filledOptions,
      });
      onClose();
    }
  };

  const canSubmit = formData.question.trim() && formData.options.filter((opt) => opt.trim()).length >= 2;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl md:text-2xl flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" />
            Create a Poll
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
          {/* Poll Question */}
          <div>
            <label className="block text-sm font-medium mb-2">Poll Question *</label>
            <input
              type="text"
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              placeholder="e.g., Best canteen in IPU? VIPS vs MAIT"
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Poll Options */}
          <div>
            <label className="block text-sm font-medium mb-2">Poll Options</label>
            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  {formData.options.length > 2 && (
                    <button
                      onClick={() => handleRemoveOption(index)}
                      className="px-3 py-2 rounded-lg border border-border hover:border-red-500 hover:text-red-500 transition-all"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {formData.options.length < 6 && (
              <button
                onClick={handleAddOption}
                className="mt-3 w-full py-3 rounded-lg border-2 border-dashed border-border hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Option
              </button>
            )}
          </div>

          {/* Poll Duration */}
          <div>
            <label className="block text-sm font-medium mb-2">Poll Duration</label>
            <select
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value={1}>1 hour</option>
              <option value={6}>6 hours</option>
              <option value={12}>12 hours</option>
              <option value={24}>24 hours</option>
              <option value={48}>2 days</option>
              <option value={168}>1 week</option>
            </select>
          </div>

          {/* Preview */}
          <div className="border border-border rounded-lg p-4 bg-sidebar-accent">
            <p className="text-xs text-muted-foreground mb-3">Preview</p>
            <h4 className="font-medium text-foreground mb-4">
              {formData.question || "Your poll question will appear here"}
            </h4>
            <div className="space-y-2">
              {formData.options.map((option, index) => (
                option.trim() && (
                  <div
                    key={index}
                    className="p-3 rounded-lg border border-border hover:border-primary transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{option}</span>
                      <span className="text-xs text-muted-foreground">0%</span>
                    </div>
                  </div>
                )
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Ends in {formData.duration} hour{formData.duration !== 1 ? "s" : ""}
            </p>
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
            disabled={!canSubmit}
            className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Create Poll
          </button>
        </div>
      </div>
    </div>
  );
}
