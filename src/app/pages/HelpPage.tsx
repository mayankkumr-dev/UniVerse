import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, HelpCircle, Send, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../components/AuthProvider";

export default function HelpPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim() || !message.trim() || !user) return;
    setSubmitting(true);
    try {
      await supabase.from("support_tickets").insert({
        user_id: user.id,
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setSubject("");
      setMessage("");
    } catch (err) {
      console.error("Failed to submit ticket:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full px-4 py-3 bg-sidebar-accent border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm";

  return (
    <div className="pb-24 md:pb-6">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border px-4 md:px-6 py-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <HelpCircle className="w-5 h-5" />
          Help & Support
        </h2>
      </div>

      <div className="max-w-xl mx-auto p-4 md:p-6">
        {submitted ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-foreground mb-2">Ticket Submitted!</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Your support ticket has been received. Our team will review it and get back to you soon.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setSubmitted(false)}
                className="px-5 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all"
              >
                Submit Another
              </button>
              <button
                onClick={() => navigate("/settings")}
                className="px-5 h-10 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-accent transition-all"
              >
                Back to Settings
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Submit a Ticket</h3>
              <p className="text-xs text-muted-foreground">
                Have a problem or feedback? Fill out the form below and our team will look into it.
              </p>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief description of your issue…"
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue or feedback in detail…"
                  rows={6}
                  className={`${inputCls} resize-none`}
                />
              </div>

              <button
                onClick={handleSubmit}
                disabled={submitting || !subject.trim() || !message.trim()}
                className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Submit Ticket
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
