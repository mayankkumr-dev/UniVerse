import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
  Mail,
  Lock,
  AlertCircle,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { logIPEvent, checkIPBanned } from "../../lib/ip";

// validation
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginPageProps {
  onNavigate: (route: string) => void;
  onLoggedIn: () => void;
}

export function LoginPage({ onNavigate, onLoggedIn }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });

  const onSubmit = async (data: LoginFormData) => {
    setSubmitting(true);
    setServerError(null);

    try {
      // Check if user's IP is banned
      const ipBanned = await checkIPBanned();
      if (ipBanned) {
        setServerError("Your access has been restricted. Contact support if you believe this is a mistake.");
        setSubmitting(false);
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        if (error.message.toLowerCase().includes("invalid")) {
          setServerError("Invalid email or password. Please try again.");
        } else {
          setServerError(error.message);
        }
        return;
      }

      // Log login IP
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session?.user?.id) {
        await logIPEvent(sessionData.session.user.id, "login");
      }

      onLoggedIn();
    } catch {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Back link */}
        <button
          onClick={() => onNavigate("landing")}
          className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        {/* Card */}
        <div className="bg-white dark:bg-card rounded-2xl shadow-sm border border-slate-200 dark:border-border p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
              <span className="text-xl font-bold text-white">U</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-foreground">
              Welcome back
            </h1>
            <p className="text-slate-500 dark:text-muted-foreground text-sm mt-1">
              Sign in to your UniVerse account
            </p>
          </div>

          {/* Server Error */}
          {serverError && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 mb-6">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 dark:text-red-400">
                {serverError}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-foreground mb-1.5 block">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  {...register("email")}
                  type="email"
                  placeholder="you@college.ac.in"
                  className={`w-full h-11 pl-10 pr-4 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground text-sm outline-none transition-all ${
                    errors.email
                      ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
                      : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-600 mt-1.5">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-foreground">
                  Password
                </label>
                <button
                  type="button"
                  className="text-xs text-indigo-600 font-medium hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className={`w-full h-11 pl-10 pr-11 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground text-sm outline-none transition-all ${
                    errors.password
                      ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
                      : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1.5">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-base transition-all flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Switch to signup */}
          <p className="text-sm text-slate-500 dark:text-muted-foreground text-center mt-6">
            Don't have an account?{" "}
            <button
              onClick={() => onNavigate("signup")}
              className="text-indigo-600 font-semibold hover:underline"
            >
              Create Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
