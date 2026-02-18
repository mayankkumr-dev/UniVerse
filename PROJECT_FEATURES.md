# UniVerse — Project Features & Prompts Log

> A comprehensive record of every major feature implemented in the UniVerse social media platform.
> **Stack:** Vite 6.3.5 · React 18.3.1 · TypeScript · Tailwind CSS · Supabase · react-router v7

---

## 1. Authentication & Onboarding

- **Custom Sign-Up Flow:** Name, Username, Email, Password, Confirm Password — all validated client-side before Supabase auth creation.
- **College Selection:** Dynamic dropdown (MAIT, USICT, etc.) with an "Others" free-text input fallback.
- **Birthday Input:** 3-dropdown system (Month / Day / Year) with automatic day-count adjustment per month.
- **Graduation Year:** Dynamic dropdown auto-populated with the next 10 years; displayed as "Class of [Year]" on profiles.
- **Approval System:** New users are created with `status = 'pending'` and redirected to `/approval-pending` showing a "~59 minutes" estimated wait message. Admins approve/deny from the Admin Panel.
- **Theme Sync:** Auto-detects the system theme (Dark/Light) on first login via `prefers-color-scheme` media query. User can override manually afterward.
- **Protected Routes:** `ProtectedRoute` wrapper checks auth state; unauthenticated users are redirected to `/login`. `AdminRoute` additionally checks `role = 'admin'`.
- **AuthProvider:** Global context (`useAuth`) providing `user`, `loading`, `signIn`, `signUp`, `signOut` across the app.

---

## 2. Navigation & Layout

- **Mobile-First Design:** Fixed bottom bar with 5 icon slots — Home, Societies, Create (+), Chat, Menu.
- **Desktop Sidebar:** Left-rail `NavigationSidebar` with labeled icons for Home, Explore, Chat, Notifications, Societies, Profile, and Admin (admin-only).
- **Mobile Header:** Top bar with UniVerse branding, notification bell (dynamic unread badge — count or "9+"), and chat icon.
- **Menu System:** The 5th mobile slot ("More") opens a bottom-sheet drawer with Saved, Settings, Help & Support, and Logout.
- **AuthenticatedLayout:** Shared `<Outlet>`-based layout wrapping all protected pages; manages tab ↔ path mapping for smooth navigation.
- **Responsive Breakpoints:** Sidebar visible on `md+`; bottom bar visible on `< md`. Seamless switch without layout flicker.

---

## 3. Chat System

- **Real-Time Messaging:** Full Supabase Realtime integration — messages appear instantly for all participants via `postgres_changes` subscription on the `messages` table.
- **Online Presence:** Green dot indicator on user avatars powered by `OnlinePresenceProvider` tracking online/offline state in real-time.
- **Unread Message Indicators:**
  - **Global red badge** on Navbar chat icon (total unread count).
  - **Blue dot** on individual chat rows in the messages list.
  - **Auto-clear** when a conversation is opened.
  - Powered by `UnreadMessagesProvider` context.
- **Media Support:**
  - **Emojis:** Zero-dependency `NativeEmojiPicker` using native Unicode characters. 7 categories (Smileys, People, Animals, Food, Travel, Activities, Objects), search bar, localStorage-persisted recent emojis. Replaced the heavy `emoji-picker-react` package (saved ~309 KB).
  - **Images:** Upload to Supabase Storage (`chat-images` bucket), displayed inline in chat bubbles. Click to open in a full-screen **lightbox** with download button.
  - **Persistence:** Images use Supabase Storage URLs — remain visible after page reload.
- **Chat Screen:** Conversation view with message input, emoji toggle, image upload button, auto-scroll to latest message.
- **Messages Screen:** List of all conversations with avatar, name, last message preview, timestamp, and unread dot.

---

## 4. Profile System

- **Clean Slate:** New profiles start completely empty — no default skills, projects, or placeholder content.
- **Profile Header:** Displays user's full name, `@username`, "Class of [Year]", and college name.
- **Real Stats:** Actual counts for Followers, Following, and Posts pulled from the database — not hardcoded.
- **Avatar & Banner:** Uploadable profile picture and cover banner stored in Supabase Storage.
- **Edit Profile Page:** Standalone route at `/profile/edit` with:
  - Banner & avatar upload with preview.
  - Bio text area.
  - Social links — LinkedIn, GitHub, personal website.
  - Tags for Skills and Society memberships.
  - Save confirmation.
- **Privacy Toggle:** Public / Private account switch (controls follow-request behavior).
- **ProfileProvider:** Global context (`useProfile`) providing the current user's profile data, `refreshProfile`, and loading state.

---

## 5. Societies & Discover

- **Search:** Real-time search by society name or category.
- **Grid View:** Card layout displaying all registered societies with logo, name, and member count.
- **Society Profile Page:** Dedicated page per society showing description, members, and admin info.

---

## 6. Admin Panel ("God Mode")

- **Role-Based Access:** Only users with `role = 'admin'` in the `profiles` table can access `/admin`. Protected by `AdminRoute` middleware.
- **10 Tabs:**

| Tab | Icon | Functionality |
|-----|------|---------------|
| **Registrations** | `UserCheck` | List pending sign-ups; Approve or Deny with one click. |
| **Users** | `Users` | Browse all users with status badges, expandable IP logs, and an Actions dropdown (Approve / Deny / Ban / Unban). |
| **Editor** | `Pencil` | Search any user by name/email/username → edit their full_name, bio, avatar_url, banner_url. Optional toggle to notify the user about the edit. |
| **Societies** | `Building2` | Create "ghost" society pages (no owner required). List existing societies. Handover ownership by email (sends a `society_transfer` notification). Delete societies. |
| **Reports** | `Flag` | View user-submitted reports with reporter/reported info. Actions: Review → Resolve or Dismiss. |
| **Banned Names** | `Ban` | Ban/unban usernames with an optional reason. |
| **Banned IPs** | `Globe` | Ban/unban IP addresses with an optional reason. Uses IP logging from sign-up and login events. |
| **Internships** | `Briefcase` | Post internship opportunities (company, role, stipend, location, apply link, logo). List and delete existing postings. |
| **Support** | `HelpCircle` | View support tickets submitted by users (subject + message). Mark tickets as resolved. |
| **Notify** | `Megaphone` | Send push notifications to **all users** (broadcast) or a **single user** (targeted). Title (optional) + message body. Success/failure feedback banner. |

---

## 7. Notification System

- **Database Schema (Phase 12):**
  - `likes` table — tracks post likes with unique `(user_id, post_id)` constraint.
  - `comments` table — stores post comments with content text.
  - `follows` table extended with `status` column (`pending` | `accepted`) for private-account follow requests.
  - `notifications` table with `actor_id`, `resource_id`, widened type constraint supporting: `info`, `admin_edit`, `society_transfer`, `follow`, `mention`, `LIKE`, `COMMENT`, `FOLLOW`, `FOLLOW_REQUEST`, `ADMIN_BROADCAST`.
- **PL/pgSQL Triggers (auto-fire on database events):**
  - `handle_new_like()` — AFTER INSERT on `likes` → creates `LIKE` notification for post owner (skips self-likes).
  - `handle_new_comment()` — AFTER INSERT on `comments` → creates `COMMENT` notification with a 100-char message preview (skips self-comments).
  - `handle_new_follow()` — BEFORE INSERT on `follows` → checks if target account is private. If yes: sets status to `pending` + creates `FOLLOW_REQUEST`. If no: sets status to `accepted` + creates `FOLLOW`.
- **NotificationsProvider:** Global context providing `notifications`, `unreadCount`, `markAsRead`, `markAllAsRead`, `removeNotification`, `refresh`. Realtime subscription for instant delivery. Fetches with Supabase joins on `profiles` (actor) and `posts` (resource).
- **Notifications Page (`/notifications`):**

| Type | Icon | Description | Actions |
|------|------|-------------|---------|
| **LIKE** | Red Heart | "[Name] liked your post." | Post thumbnail on right |
| **COMMENT** | Blue MessageCircle | "[Name] commented: 'preview…'" | Post thumbnail on right |
| **FOLLOW** | Indigo UserPlus | "[Name] started following you." | "Follow Back" button |
| **FOLLOW_REQUEST** | Amber UserPlus | "[Name] requested to follow you." | "Confirm" (green) / "Delete" (grey) buttons |
| **ADMIN_BROADCAST** | Purple Megaphone | "**Admin** message text" with optional bold title | Purple megaphone avatar |

- **Unread Indicators:** Blue dot + subtle background highlight on unread rows. Badge count on bell icon in desktop sidebar and mobile header.
- **Mark All Read:** One-tap button in header clears all unread state.

---

## 8. Settings & Privacy

- **Privacy Toggle:** Public / Private account switch. Private accounts require follow-request approval (handled by the `handle_new_follow` trigger).
- **Help & Support:** User-facing complaint/feedback form that creates a `support_tickets` row. Admin views and resolves from the Support tab.
- **Settings Bottom Sheet:** Accessible from the mobile "More" menu. Contains links to Edit Profile, Privacy, Help, and Logout.

---

## 9. Feed & Content

- **Dual Feed:** `DualFeed` component with swipeable tabs or toggle.
- **Post Creation:**
  - `CreatePost` — General post composer.
  - `CreatePollPost` — Poll creation.
  - `CreateDoubtPost` — Academic doubt/question post.
  - `CreateCollaborationPost` — Collaboration request post.
  - `CreateProjectPost` — Project showcase post.
  - `PostTypeSelector` — Bottom sheet to pick post type.
- **Post Card:** `PostCard` component rendering content, images, like/comment counts, and interaction buttons.
- **Floating Action Button:** Mobile FAB for quick post creation.
- **Pull to Refresh:** Swipe-down gesture to reload the feed.

---

## 10. Discover & Trending

- **Search Bar:** Global search component.
- **Trending Widget:** Shows trending topics/hashtags.
- **Trending Internships:** Carousel or section for featured internship postings.
- **Upcoming Events:** Event cards with date, title, and description.
- **Who to Follow:** Suggested user profiles.
- **Suggested Societies:** Recommended societies to join.

---

## 11. Stories

- **Stories Bar:** Horizontal scrollable row of story circles at the top of the feed.
- **Story Viewer:** Full-screen immersive story viewing experience.
- **Desktop Story Modal:** Dedicated modal for viewing stories on larger screens.
- **Swipe Navigation:** Swipe between stories with gesture hints (`SwipeHint` component).

---

## 12. Placement Board

- **Job & Internship Cards:** `JobCard` and `EventCard` components for listing placement-related opportunities.
- **Placement Board Page:** Aggregated view of all placement-related content.

---

## 13. Theme System

- **ThemeProvider:** Global dark/light mode management with `useTheme` hook.
- **Theme Toggle:** `ThemeToggle` component for manual switching.
- **System Detection:** Auto-sync with OS-level `prefers-color-scheme` on first load.
- **Persistent Preference:** Stored in localStorage so the choice survives page reloads.
- **CSS Variables:** Custom theme tokens defined in `theme.css` for consistent styling.

---

## 14. Infrastructure & Database

- **Supabase Project:** `mxdbkippwwzmduiyrexv` — Auth, Database, Storage, Realtime, Edge Functions.
- **Idempotent Migrations:** Single migration file (`001_profiles_reports.sql`, ~650 lines) with `DO $$ ... EXCEPTION WHEN OTHERS THEN NULL` pattern for safe re-runs across 12 phases.
- **Row Level Security (RLS):** Policies on all core tables (profiles, posts, likes, comments, follows, notifications, messages, reports, etc.).
- **Realtime Publications:** `messages` and `notifications` tables published to `supabase_realtime` for live updates.
- **Security Definer Functions:** All trigger functions use `security definer` to bypass RLS for server-side notification generation.
- **IP Tracking:** `ip_logs` table recording IP + user-agent on sign-up and login events.
- **Provider Stack (main.tsx):** `BrowserRouter → ThemeProvider → AuthProvider → ProfileProvider → UnreadMessagesProvider → NotificationsProvider → OnlinePresenceProvider → AppRouter`.

---

## 15. Performance Optimizations

- **Zero-Dependency Emoji Picker:** Replaced `emoji-picker-react` (309 KB) with native Unicode `NativeEmojiPicker` — saved ~30% of JS bundle.
- **Bundle Size:** Total JS output ~750 KB (gzipped ~198 KB) for 1791 modules.
- **Lazy Category Loading:** Emoji categories load on tab switch, not upfront.
- **localStorage Caching:** Recent emojis, theme preference, and other user state persisted locally to avoid redundant API calls.
- **Optimistic Updates:** Notification read/delete actions update UI instantly before the database round-trip completes.
- **Fallback Queries:** NotificationsProvider gracefully falls back to a join-less query if FK constraint names don't match Supabase's auto-generated names.

---

*Last updated: 16 February 2026*
