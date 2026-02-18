import { Navigate, useLocation } from "react-router";
import { useAuth } from "./AuthProvider";
import { useProfile } from "./ProfileProvider";

// redirects to /login if not authed, or /approval-pending if not approved
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const location = useLocation();

  // wait for auth + profile to load
  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center animate-pulse shadow-lg">
          <span className="text-white font-bold text-lg">U</span>
        </div>
      </div>
    );
  }

  // not logged in
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // profile not approved yet
  if (profile && profile.status !== "approved") {
    return <Navigate to="/approval-pending" replace />;
  }

  // all good
  return <>{children}</>;
}

// admin-only route guard
export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center animate-pulse shadow-lg">
          <span className="text-white font-bold text-lg">U</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!profile || profile.role !== "admin") {
    return <Navigate to="/feed" replace />;
  }

  return <>{children}</>;
}

// kick logged-in users away from /login and /signup
export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center animate-pulse shadow-lg">
          <span className="text-white font-bold text-lg">U</span>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/feed" replace />;
  }

  return <>{children}</>;
}
