import { Routes, Route, useNavigate, Navigate } from "react-router";
import { LandingPage } from "./pages/LandingPage";
import { SignUpPage } from "./pages/SignUpPage";
import { LoginPage } from "./pages/LoginPage";
import { ApprovalPendingPage } from "./pages/ApprovalPendingPage";
import { AdminPanel } from "./pages/AdminPanel";
import { useAuth } from "./components/AuthProvider";
import { ProtectedRoute, PublicOnlyRoute, AdminRoute } from "./components/ProtectedRoute";
import AuthenticatedLayout from "./layouts/AuthenticatedLayout";

// Lazy-loaded page components
import FeedPage from "./pages/FeedPage";
import ChatPage from "./pages/ChatPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import ExplorePage from "./pages/ExplorePage";
import PlacementsPage from "./pages/PlacementsPage";
import SocietiesPage from "./pages/SocietiesPage";
import SavedPage from "./pages/SavedPage";
import EditProfilePage from "./pages/EditProfilePage";
import HelpPage from "./pages/HelpPage";
import NotificationsPage from "./pages/NotificationsPage";

export function AppRouter() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const go = (route: string) => {
    const routes: Record<string, string> = {
      landing: "/",
      signup: "/signup",
      login: "/login",
      "approval-pending": "/approval-pending",
      dashboard: "/feed",
      feed: "/feed",
      admin: "/admin",
    };
    navigate(routes[route] || "/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-background flex items-center justify-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center animate-pulse shadow-lg">
          <span className="text-white font-bold text-lg">U</span>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* public */}
      <Route
        path="/"
        element={
          user ? <Navigate to="/feed" replace /> : <LandingPage onNavigate={go} />
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnlyRoute>
            <SignUpPage
              onNavigate={go}
              onVerified={() => go("approval-pending")}
            />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage
              onNavigate={go}
              onLoggedIn={() => go("feed")}
            />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/approval-pending"
        element={<ApprovalPendingPage onNavigate={go} />}
      />

      {/* auth required */}
      <Route
        element={
          <ProtectedRoute>
            <AuthenticatedLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/edit" element={<EditProfilePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/placements" element={<PlacementsPage />} />
        <Route path="/societies" element={<SocietiesPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
      </Route>

      {/* admin only */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        }
      />

      <Route path="/dashboard" element={<Navigate to="/feed" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
