import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
  Mail,
  User,
  AtSign,
  Lock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  GraduationCap,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { logIPEvent, checkIPBanned } from "../../lib/ip";
import { GraduationYearSelect } from "../components/GraduationYearSelect";
import { DateOfBirthSelect } from "../components/DateOfBirthSelect";

// validation
const IPU_COLLEGES = [
  "BPIT", "BVPCOE", "GTB4CEC", "GTBIT", "MAIMS", "MAIT", "MSIT", "USICT", "OTHERS"
] as const;

const signUpSchema = z
  .object({
    fullName: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(60, "Name too long"),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username too long")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Only letters, numbers, and underscores allowed",
      ),
    email: z.string().email("Please enter a valid email address"),
    college: z.string().min(1, "Please select your college"),
    customCollege: z.string().optional(),
    graduationYear: z.string().min(1, "Please select your graduation year"),
    dobMonth: z.string().min(1, "Please select your birth month"),
    dobDay: z.string().min(1, "Please select your birth day"),
    dobYear: z.string().min(1, "Please select your birth year"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain an uppercase letter")
      .regex(/[0-9]/, "Must contain a number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine(
    (data) => data.college !== "OTHERS" || (data.customCollege && data.customCollege.trim().length >= 2),
    {
      message: "Please enter your college name",
      path: ["customCollege"],
    }
  );

type SignUpFormData = z.infer<typeof signUpSchema>;

interface SignUpPageProps {
  onNavigate: (route: string) => void;
  // called after signup + OTP verification
  onVerified: () => void;
}

// two-phase signup: fill form -> get OTP -> verify -> approval pending
export function SignUpPage({ onNavigate, onVerified }: SignUpPageProps) {
  const [phase, setPhase] = useState<"form" | "otp">("form");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  // Username availability
  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "banned"
  >("idle");
  const [usernameChecked, setUsernameChecked] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    mode: "onBlur",
  });

  const watchedUsername = watch("username");
  const watchedCollege = watch("college");

  // check if username is taken (debounced)
  const checkUsername = useCallback(async (username: string) => {
    if (!username || username.length < 3 || !/^[a-zA-Z0-9_]+$/.test(username)) {
      setUsernameStatus("idle");
      return;
    }

    setUsernameStatus("checking");

    try {
      // Check banned usernames first
      const { data: banned } = await supabase
        .from("banned_usernames")
        .select("id")
        .ilike("username", username)
        .limit(1);

      if (banned && banned.length > 0) {
        setUsernameStatus("banned");
        setUsernameChecked(username);
        return;
      }

      // Check existing profiles
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .ilike("username", username)
        .limit(1);

      if (existing && existing.length > 0) {
        setUsernameStatus("taken");
      } else {
        setUsernameStatus("available");
      }
      setUsernameChecked(username);
    } catch {
      setUsernameStatus("idle");
    }
  }, []);

  // Debounce: wait 500ms after user stops typing
  useEffect(() => {
    if (!watchedUsername || watchedUsername.length < 3) {
      setUsernameStatus("idle");
      return;
    }

    const timer = setTimeout(() => {
      checkUsername(watchedUsername);
    }, 500);

    return () => clearTimeout(timer);
  }, [watchedUsername, checkUsername]);

  // phase 1: submit signup
  const onSubmit = async (data: SignUpFormData) => {
    // Block if username is taken or banned
    if (usernameStatus === "taken" || usernameStatus === "banned") {
      setServerError("This username is not available. Please choose another.");
      return;
    }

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

      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            username: data.username,
            college: data.college === "OTHERS" ? data.customCollege : data.college,
            graduation_year: parseInt(data.graduationYear),
            date_of_birth: `${data.dobYear}-${data.dobMonth}-${data.dobDay}`,
          },
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes("already registered")) {
          setServerError(
            "An account with this email already exists. Try signing in.",
          );
        } else {
          setServerError(error.message);
        }
        return;
      }

      // Move to OTP phase
      setRegisteredEmail(data.email);
      setPhase("otp");
    } catch {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // phase 2: verify OTP
  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      setOtpError("Please enter the full 6-digit code");
      return;
    }

    setVerifying(true);
    setOtpError(null);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: registeredEmail,
        token: otp,
        type: "signup",
      });

      if (error) {
        setOtpError(error.message);
        return;
      }

      // Log signup IP
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session?.user?.id) {
        await logIPEvent(sessionData.session.user.id, "signup");
      }

      // Verified — redirect to approval-pending
      onVerified();
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    setOtpError(null);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: registeredEmail,
    });
    if (error) {
      setOtpError(error.message);
    } else {
      setOtpError(null);
      setOtp("");
    }
  };

  // OTP verification UI
  if (phase === "otp") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-card rounded-2xl shadow-sm border border-slate-200 dark:border-border p-8 md:p-10">
            {/* Mail icon */}
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-indigo-600" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900 dark:text-foreground text-center mb-2">
              Verify Your Email
            </h2>
            <p className="text-slate-500 dark:text-muted-foreground text-center text-sm mb-4 leading-relaxed">
              We've sent a verification link to{" "}
              <span className="font-semibold text-slate-900 dark:text-foreground">
                {registeredEmail}
              </span>
              . Click the link in the email to verify your account, or enter the 6-digit code below.
            </p>
            <p className="text-xs text-amber-600 dark:text-amber-400 text-center mb-6 bg-amber-50 dark:bg-amber-500/10 rounded-lg px-3 py-2">
              Can't find it? Check your <strong>Spam</strong> or <strong>Promotions</strong> folder.
            </p>

            {/* OTP Input — 6 individual boxes */}
            <div className="flex justify-center gap-2 mb-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={otp[i] || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/, "");
                    const newOtp =
                      otp.substring(0, i) + val + otp.substring(i + 1);
                    setOtp(newOtp.substring(0, 6));
                    // Auto-focus next input
                    if (val && i < 5) {
                      document.getElementById(`otp-${i + 1}`)?.focus();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !otp[i] && i > 0) {
                      document.getElementById(`otp-${i - 1}`)?.focus();
                    }
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    const pasted = e.clipboardData
                      .getData("text")
                      .replace(/\D/g, "")
                      .substring(0, 6);
                    setOtp(pasted);
                    const focusIdx = Math.min(pasted.length, 5);
                    document.getElementById(`otp-${focusIdx}`)?.focus();
                  }}
                  className="w-12 h-14 text-center text-xl font-semibold rounded-xl border-2 border-slate-200 dark:border-border bg-slate-50 dark:bg-input focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 outline-none transition-all text-slate-900 dark:text-foreground"
                />
              ))}
            </div>

            {/* Error */}
            {otpError && (
              <div className="flex items-center gap-2 text-red-600 text-sm mb-4 justify-center">
                <AlertCircle className="w-4 h-4" />
                {otpError}
              </div>
            )}

            {/* Verify button */}
            <button
              onClick={handleVerifyOtp}
              disabled={verifying || otp.length !== 6}
              className="w-full h-12 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-all flex items-center justify-center gap-2"
            >
              {verifying ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "Verify & Continue"
              )}
            </button>

            {/* Resend */}
            <p className="text-sm text-slate-500 dark:text-muted-foreground text-center mt-4">
              Didn't receive the code?{" "}
              <button
                onClick={handleResendOtp}
                className="text-indigo-600 font-semibold hover:underline"
              >
                Resend
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // signup form UI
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
              Create your account
            </h1>
            <p className="text-slate-500 dark:text-muted-foreground text-sm mt-1">
              Join the UniVerse community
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
            {/* Full Name */}
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-foreground mb-1.5 block">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  {...register("fullName")}
                  placeholder="Rahul Sharma"
                  className={`w-full h-11 pl-10 pr-4 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground text-sm outline-none transition-all ${
                    errors.fullName
                      ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
                      : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  }`}
                />
              </div>
              {errors.fullName && (
                <p className="text-xs text-red-600 mt-1.5">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            {/* Username */}
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-foreground mb-1.5 block">
                Username
              </label>
              <div className="relative">
                <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  {...register("username")}
                  placeholder="rahulsharma"
                  className={`w-full h-11 pl-10 pr-10 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground text-sm outline-none transition-all ${
                    errors.username || usernameStatus === "taken" || usernameStatus === "banned"
                      ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
                      : usernameStatus === "available"
                      ? "border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
                      : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  }`}
                />
                {/* Status indicator */}
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                  {usernameStatus === "checking" && (
                    <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />
                  )}
                  {usernameStatus === "available" && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                  {(usernameStatus === "taken" || usernameStatus === "banned") && (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                </div>
              </div>
              {errors.username && (
                <p className="text-xs text-red-600 mt-1.5">
                  {errors.username.message}
                </p>
              )}
              {!errors.username && usernameStatus === "available" && (
                <p className="text-xs text-emerald-600 mt-1.5">
                  Username is available!
                </p>
              )}
              {!errors.username && usernameStatus === "taken" && (
                <p className="text-xs text-red-600 mt-1.5">
                  This username is already taken
                </p>
              )}
              {!errors.username && usernameStatus === "banned" && (
                <p className="text-xs text-red-600 mt-1.5">
                  This username is not allowed
                </p>
              )}
            </div>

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
                  placeholder="rahul@mait.ac.in"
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

            {/* College */}
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-foreground mb-1.5 block">
                College
              </label>
              <div className="relative">
                <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  {...register("college")}
                  className={`w-full h-11 pl-10 pr-4 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground text-sm outline-none transition-all appearance-none cursor-pointer ${
                    errors.college
                      ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
                      : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  }`}
                >
                  <option value="">Select your college</option>
                  {IPU_COLLEGES.map((c) => (
                    <option key={c} value={c}>
                      {c === "OTHERS" ? "Others" : c}
                    </option>
                  ))}
                </select>
              </div>
              {errors.college && (
                <p className="text-xs text-red-600 mt-1.5">
                  {errors.college.message}
                </p>
              )}

              {/* Custom college name when OTHERS selected */}
              {watchedCollege === "OTHERS" && (
                <div className="mt-3">
                  <input
                    {...register("customCollege")}
                    type="text"
                    placeholder="Enter your college name"
                    className={`w-full h-11 px-4 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground text-sm outline-none transition-all ${
                      errors.customCollege
                        ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
                        : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                    }`}
                  />
                  {errors.customCollege && (
                    <p className="text-xs text-red-600 mt-1.5">
                      {errors.customCollege.message}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Graduation Year */}
            <GraduationYearSelect
              registration={register("graduationYear")}
              error={errors.graduationYear?.message}
            />

            {/* Date of Birth */}
            <DateOfBirthSelect
              monthRegistration={register("dobMonth")}
              dayRegistration={register("dobDay")}
              yearRegistration={register("dobYear")}
              monthError={errors.dobMonth?.message}
              dayError={errors.dobDay?.message}
              yearError={errors.dobYear?.message}
            />

            {/* Password */}
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-foreground mb-1.5 block">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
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

            {/* Confirm Password */}
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-foreground mb-1.5 block">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  {...register("confirmPassword")}
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter your password"
                  className={`w-full h-11 pl-10 pr-11 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground text-sm outline-none transition-all ${
                    errors.confirmPassword
                      ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
                      : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-600 mt-1.5">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || usernameStatus === "checking" || usernameStatus === "taken" || usernameStatus === "banned"}
              className="w-full h-12 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-base transition-all flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating account…
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Switch to login */}
          <p className="text-sm text-slate-500 dark:text-muted-foreground text-center mt-6">
            Already have an account?{" "}
            <button
              onClick={() => onNavigate("login")}
              className="text-indigo-600 font-semibold hover:underline"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
