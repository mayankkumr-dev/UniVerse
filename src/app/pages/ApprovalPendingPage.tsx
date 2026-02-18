import { Hourglass, ArrowLeft, Clock, CheckCircle2 } from "lucide-react";

interface ApprovalPendingPageProps {
  onNavigate: (route: string) => void;
}

// shown after OTP verification while we review their profile
export function ApprovalPendingPage({ onNavigate }: ApprovalPendingPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="bg-white dark:bg-card rounded-2xl shadow-sm border border-slate-200 dark:border-border p-8 md:p-12">
          {/* Success Badge */}
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
          </div>

          {/* Hourglass Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
              <Hourglass className="w-10 h-10 text-indigo-600 animate-pulse" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-foreground mb-4">
            Verification Successful!
          </h1>

          {/* Message — exact spec text */}
          <p className="text-slate-500 dark:text-muted-foreground leading-relaxed mb-8 max-w-md mx-auto">
            To ensure the safety of our community, our team reviews every
            profile. We will send you an official invite link to your email in
            approximately{" "}
            <span className="font-bold text-slate-900 dark:text-foreground">
              59 minutes
            </span>
            .
          </p>

          {/* Estimated time indicator */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground text-sm font-medium mb-8">
            <Clock className="w-4 h-4" />
            Estimated review time: ~59 min
          </div>

          {/* Action button */}
          <div>
            <button
              onClick={() => onNavigate("landing")}
              className="inline-flex items-center gap-2 h-12 px-8 rounded-full border-2 border-slate-200 dark:border-border bg-white dark:bg-card hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-accent text-slate-900 dark:text-foreground font-semibold text-base transition-all active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>
          </div>
        </div>

        {/* Footer hint */}
        <p className="text-xs text-slate-400 dark:text-muted-foreground mt-6">
          Check your inbox (and spam folder) for our invite email.
          <br />
          Need help?{" "}
          <a href="#" className="underline hover:text-indigo-600">
            Contact Support
          </a>
        </p>
      </div>
    </div>
  );
}
