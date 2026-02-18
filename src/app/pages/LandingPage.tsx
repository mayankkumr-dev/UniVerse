import { GraduationCap, ArrowRight, Sparkles } from "lucide-react";

interface LandingPageProps {
  onNavigate: (route: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-background flex">
      {/* brand panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 relative overflow-hidden items-center justify-center">
        {/* Decorative circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-white/5 rounded-full" />
        <div className="absolute top-1/3 right-16 w-48 h-48 bg-white/5 rounded-full" />

        <div className="relative z-10 max-w-md px-12 text-white">
          {/* Logo mark */}
          <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-8 shadow-lg">
            <span className="text-3xl font-bold">U</span>
          </div>

          <h1 className="text-4xl font-bold leading-tight mb-4">
            Your Campus,
            <br />
            <span className="text-indigo-200">Synced.</span>
          </h1>

          <p className="text-indigo-100 text-lg leading-relaxed mb-8">
            Connect with societies, discover internships, share moments, and
            build your college legacy — all in one place.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-3">
            {["Stories", "Placement Board", "Society Profiles", "Campus Chat"].map(
              (feat) => (
                <span
                  key={feat}
                  className="px-4 py-1.5 rounded-full bg-white/10 text-sm font-medium text-indigo-100 backdrop-blur-sm"
                >
                  {feat}
                </span>
              ),
            )}
          </div>
        </div>
      </div>

      {/* auth card */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile-only logo */}
          <div className="lg:hidden flex flex-col items-center mb-10">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg mb-4">
              <span className="text-2xl font-bold text-white">U</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-foreground">
              UniVerse
            </h2>
          </div>

          {/* Card */}
          <div className="bg-white dark:bg-card rounded-2xl shadow-sm border border-slate-200 dark:border-border p-8 md:p-10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wide">
                Welcome
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-foreground mb-2">
              UniVerse: Your Campus, Synced.
            </h1>

            <p className="text-slate-500 dark:text-muted-foreground mb-8 leading-relaxed">
              Join thousands of IPU students already on the platform. Share,
              collaborate, and grow together.
            </p>

            {/* CTA Buttons */}
            <div className="space-y-3">
              {/* Primary — Create Account */}
              <button
                onClick={() => onNavigate("signup")}
                className="w-full flex items-center justify-center gap-2 h-12 rounded-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-semibold text-base shadow-sm transition-all"
              >
                <GraduationCap className="w-5 h-5" />
                Create Account
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

              {/* Secondary — Sign In */}
              <button
                onClick={() => onNavigate("login")}
                className="w-full flex items-center justify-center gap-2 h-12 rounded-full border-2 border-slate-200 dark:border-border bg-white dark:bg-card hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-accent active:scale-[0.98] text-slate-900 dark:text-foreground font-semibold text-base transition-all"
              >
                Sign In
              </button>
            </div>

            {/* Footer blurb */}
            <p className="text-xs text-slate-400 dark:text-muted-foreground text-center mt-6 leading-relaxed">
              By creating an account you agree to our{" "}
              <a href="#" className="underline hover:text-indigo-600">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="underline hover:text-indigo-600">
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
