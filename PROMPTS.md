# UniVerse — Master Prompts Archive

> Every coding prompt used to build the UniVerse social media platform, organized by feature.
> Copy any block below to reproduce or extend a feature.

---

## 1. Authentication & Onboarding

```markdown
# Feature: Auth & Onboarding

- **Sign Up Form:** Create a sign-up page with fields: Full Name, Username, Email, Password, Confirm Password. Validate all fields client-side before submission.
- **College Dropdown:** Add a dynamic dropdown for college selection (MAIT, USICT, DTU, NSUT, IGDTUW, etc.). Include an "Others" option that reveals a free-text input.
- **Birthday Input:** Build a 3-dropdown date picker (Month / Day / Year). Auto-adjust day count based on selected month (28/29/30/31).
- **Graduation Year:** Add a dropdown auto-populated with the next 10 years from the current date.
- **Theme Detection:** On first login, auto-detect the user's OS theme (Dark/Light) via `prefers-color-scheme` media query and apply it.
- **Approval Flow:** After sign-up, create the user in Supabase Auth and insert a `profiles` row with `status = 'pending'`. Redirect them to `/approval-pending` showing an estimated wait time of "~59 minutes".
- **Login:** Email + Password login. On success, check profile status — if `pending`, redirect to `/approval-pending`; if `approved`, redirect to `/feed`; if `banned`/`denied`, show an error.
```

---

## 2. Auth Provider & Protected Routes

```markdown
# Feature: AuthProvider & Route Protection

- **AuthProvider:** Create a React context (`AuthProvider`) that wraps the entire app. It should:
  - Listen to `supabase.auth.onAuthStateChange` for session changes.
  - Expose `user`, `loading`, `signIn()`, `signUp()`, `signOut()` via a `useAuth()` hook.
- **ProtectedRoute:** Create a wrapper component that checks `useAuth()`. If no user and not loading, redirect to `/login`. Otherwise render `<Outlet />`.
- **AdminRoute:** Extend ProtectedRoute — also query `profiles.role` for the current user. If `role !== 'admin'`, show "Access Denied" page.
- **AuthenticatedLayout:** Create a layout component with `<Outlet />` that wraps all protected pages. It should include the NavigationSidebar (desktop), MobileBottomNav, and MobileHeader. Manage a `pathToTab` and `tabToPath` mapping for tab highlight sync.
```

---

## 3. Navigation & Layout

```markdown
# Feature: Navigation & Layout (Mobile-First)

- **MobileBottomNav:** Fixed bottom bar visible on screens < md. 5 icon slots:
  1. Home (house icon)
  2. Societies (building icon)
  3. Create Post (+ icon, centered, larger)
  4. Chat (message icon, with red unread badge)
  5. More/Menu (hamburger icon, opens a bottom sheet)
- **MobileHeader:** Sticky top bar with:
  - UniVerse logo/text on the left.
  - Bell icon (notifications) with a dynamic badge showing unread count (number, or "9+" if > 9). Clicking navigates to `/notifications`.
  - Chat icon navigating to `/chat`.
- **NavigationSidebar (Desktop):** Left-rail sidebar visible on md+ screens. Items: Home, Explore, Chat (with unread badge), Notifications (with unread badge), Societies, Profile, Admin (admin-only). Each item highlights when its route is active.
- **SettingsBottomSheet:** Triggered from the "More" slot. Contains: Saved, Settings, Edit Profile, Help & Support, Logout.
```

---

## 4. Theme System

```markdown
# Feature: Dark/Light Theme System

- **ThemeProvider:** Create a context that manages `theme` state ('light' | 'dark' | 'system'). On mount, read from localStorage. If no saved preference, detect OS preference via `window.matchMedia('(prefers-color-scheme: dark)')`.
- **ThemeToggle:** A button/switch component to manually toggle between dark and light. Save the choice to localStorage.
- **CSS Variables:** Define all color tokens in `theme.css` using CSS custom properties. The `dark` class on `<html>` switches the entire palette.
- **Tailwind Integration:** Use Tailwind's `dark:` variant throughout all components. Ensure every background, text, border, and accent color has a dark mode counterpart.
```

---

## 5. Profile System

```markdown
# Feature: User Profile System

- **ProfileProvider:** Global context providing the logged-in user's profile data via `useProfile()`. Fetches from `profiles` table on auth change. Exposes `profile`, `loading`, `refreshProfile()`.
- **UserProfile Page:** Display:
  - Banner image (or gradient fallback).
  - Avatar with online status dot.
  - Full name, @username, bio.
  - "Class of [graduation_year]" and college name.
  - Real stats: Followers count, Following count, Posts count — queried from `follows` and `posts` tables.
  - Edit Profile button (only on own profile).
- **EditProfile Page (`/profile/edit`):**
  - Banner upload with preview (Supabase Storage).
  - Avatar upload with preview.
  - Full name, bio, college, batch editable fields.
  - Social links: LinkedIn URL, GitHub URL, Website URL.
  - Skills tags (add/remove).
  - Society membership tags.
  - Privacy toggle: Public / Private account.
  - Save button → updates `profiles` table.
- **Clean Slate:** New profiles must start completely empty — no default skills, projects, or placeholder text.
```

---

## 6. Chat System

```markdown
# Feature: Real-Time Chat with Supabase

- **Messages Screen (`/chat`):** List all conversations for the current user. Each row shows:
  - Other user's avatar (with online dot).
  - Their name.
  - Last message preview (truncated).
  - Timestamp.
  - Blue unread dot if there are unread messages.
- **ChatScreen:** Full conversation view between two users:
  - Message bubbles (sent = right/indigo, received = left/gray).
  - Auto-scroll to the latest message on load and on new message.
  - Text input with Send button.
  - Emoji button → opens NativeEmojiPicker.
  - Image upload button → uploads to Supabase Storage `chat-images` bucket, sends the public URL as a message with `type = 'image'`.
  - Image messages rendered as thumbnails. Click to open a full-screen lightbox overlay with a Download button.
- **Realtime:** Subscribe to `postgres_changes` on the `messages` table filtered by conversation. New messages appear instantly.
- **Persistence:** All messages stored in Supabase `messages` table. Images stored in Supabase Storage — URLs remain valid after page reload.
```

---

## 7. Unread Messages Provider

```markdown
# Feature: Unread Message Tracking

- **UnreadMessagesProvider:** Global context that:
  - Fetches unread message count on mount by querying messages where `receiver_id = user.id` and `is_read = false`.
  - Subscribes to Supabase Realtime for new INSERT events on the `messages` table.
  - Exposes `unreadCount` and `markConversationRead(otherUserId)`.
  - `markConversationRead` updates all unread messages from that sender to `is_read = true`.
- **Badge Integration:**
  - MobileBottomNav chat icon shows a red badge with `unreadCount`.
  - NavigationSidebar chat item shows a badge with `unreadCount`.
  - Individual chat rows show a blue dot for unread conversations.
```

---

## 8. Native Emoji Picker

```markdown
# Feature: Zero-Dependency Emoji Picker

- **Goal:** Replace the heavy `emoji-picker-react` package (~309 KB) with a lightweight, zero-dependency native Unicode emoji picker.
- **NativeEmojiPicker Component:**
  - 7 category tabs: Smileys, People, Animals, Food, Travel, Activities, Objects.
  - Each category contains an array of native Unicode emoji characters (no images, no sprite sheets).
  - Search bar at the top — filters emojis by keyword matching.
  - "Recent" section powered by localStorage — stores the last 16 used emojis.
  - Clicking an emoji calls `onSelect(emoji)` callback.
  - Styled with Tailwind, supports dark mode.
- **Integration:** Used in ChatScreen (message composer) and CreatePost (post composer). Toggled via an emoji button.
- **Result:** Bundle size dropped from ~1030 KB to ~732 KB total JS.
```

---

## 9. Online Presence

```markdown
# Feature: Online Presence Tracking

- **OnlinePresenceProvider:** Global context that:
  - On mount, upserts an `online_status` row for the current user with `is_online = true` and `last_seen = now()`.
  - Sets up a `beforeunload` listener to set `is_online = false` on tab close.
  - Periodically updates `last_seen` (heartbeat) to keep presence accurate.
  - Subscribes to Supabase Realtime on the `online_status` table to track other users' presence.
  - Exposes `isUserOnline(userId)` function.
- **Green Dot:** Avatar components check `isUserOnline(userId)` and show a green dot indicator on the bottom-right corner of the avatar when the user is online.
```

---

## 10. Feed & Post Creation

```markdown
# Feature: Feed & Post System

- **DualFeed:** Swipeable or toggleable feed component with two views (e.g., "For You" and "Following").
- **PostCard:** Renders a single post with:
  - Author avatar, name, username, timestamp.
  - Post content (text).
  - Post image (if any).
  - Like button, Comment button, Share button with counts.
- **Post Creation (`/create`):**
  - PostTypeSelector bottom sheet to choose post type.
  - CreatePost — General text/image post composer.
  - CreatePollPost — Poll with multiple options.
  - CreateDoubtPost — Academic question format.
  - CreateCollaborationPost — Looking-for-collaborators post.
  - CreateProjectPost — Project showcase with links.
- **FloatingActionButton:** Mobile FAB (bottom-right) that opens the post creation flow.
- **PullToRefresh:** Swipe-down gesture on the feed triggers a reload of posts.
```

---

## 11. Societies & Discover

```markdown
# Feature: Societies & Discover

- **Societies Page (`/societies`):** Grid layout of society cards. Each card shows logo, name, category, and member count.
- **Search:** Real-time filtering by society name or category as the user types.
- **SocietyProfile Page:** Individual society page showing:
  - Banner and logo.
  - Description, college, admin/owner info.
  - Member list.
- **SuggestedSocieties Widget:** Sidebar widget recommending societies the user hasn't joined yet.
```

---

## 12. Discover & Trending Widgets

```markdown
# Feature: Discover Widgets

- **SearchBar:** Global search component for finding users, societies, or content.
- **TrendingWidget:** Shows trending topics/hashtags on the platform.
- **TrendingInternships:** Section/carousel featuring the latest internship postings from the admin.
- **UpcomingEvents:** Event cards displaying date, title, description, and location.
- **WhoToFollow:** Suggested user profiles the current user might want to follow.
- **SuggestedSocieties:** Recommended societies based on college or interests.
```

---

## 13. Stories

```markdown
# Feature: Stories System

- **HorizontalStoriesBar / StoriesBar:** Horizontal scrollable row of circular story avatars at the top of the feed. Current user's story slot shows a "+" to create. Unseen stories have a gradient ring.
- **StoryViewer:** Full-screen immersive viewer:
  - Tap left/right sides to go prev/next.
  - Progress bar at the top showing auto-advance timer.
  - Swipe down or tap X to close.
- **DesktopStoryViewer / DesktopStoryModal:** Larger modal-based viewer for desktop screens.
- **SwipeHint:** First-time UI hint teaching users they can swipe between stories.
```

---

## 14. Placement Board

```markdown
# Feature: Placement Board

- **PlacementBoard Page:** Aggregated view of job and internship opportunities.
- **JobCard:** Displays company name, role, location, stipend, and an apply link.
- **EventCard:** Displays placement drive events with date, title, and description.
```

---

## 15. Admin Panel ("God Mode")

```markdown
# Feature: Admin Panel with Full Control

- **Route:** `/admin` — protected by AdminRoute (checks `profiles.role = 'admin'`).
- **Top Bar:** Back arrow, Admin Panel title with shield icon, Refresh button.
- **Tabs (10 total):**

### Registrations Tab
- List all profiles with `status = 'pending'`.
- Each row: avatar, name, username, email, date.
- Two buttons: Approve (sets status to 'approved') and Deny (sets status to 'denied').

### Users Tab
- List ALL profiles with status badges (approved/pending/denied/banned).
- Search by name, username, or email.
- Expandable IP logs per user (click to fetch from `ip_logs` table).
- Actions dropdown: Approve / Deny / Ban / Unban.

### Editor Tab
- Search for any user by name, username, or email.
- Select a user → edit their full_name, bio, avatar_url, banner_url.
- Toggle: "Notify user about this edit" (if checked, inserts an `admin_edit` notification).
- Save button → updates the `profiles` table.

### Societies Tab
- **Create Ghost Society:** Form with name, description, college, logo_url. Creates a society with no owner (admin-created placeholder).
- **List Societies:** Shows all societies with owner info.
- **Handover Ownership:** Enter an email → finds the user → transfers `owner_id`. Sends a `society_transfer` notification.
- **Delete Society:** Remove a society entirely.

### Reports Tab
- List all rows from `reports` table with reporter and reported user info (joined).
- Actions: "Review" button changes status to 'reviewed'. Then Resolve or Dismiss.

### Banned Names Tab
- Input field + reason → inserts into `banned_usernames` table.
- List all banned usernames with reason and date.
- Unban button removes the row.

### Banned IPs Tab
- Input field + reason → inserts into `banned_ips` table.
- List all banned IPs with reason and date.
- Unban button removes the row.

### Internships Tab
- **Create Internship:** Form with company_name, role, stipend, location, apply_link, logo_url. Inserts into `internships` table.
- **List Internships:** Shows all postings with details and an external apply link.
- **Delete:** Remove an internship posting.

### Support Tab
- List all rows from `support_tickets` table.
- Each ticket shows: user info (name, username, email), subject, message, status, date.
- "Resolve" button updates `status = 'resolved'`.

### Notify Tab
- **Mode Toggle:** "All Users" or "Single User".
- **All Users mode:** Title (optional) + Message (required). On send, fetches all approved profile IDs and batch-inserts ADMIN_BROADCAST notifications for each.
- **Single User mode:** Search box to find a user by name/username/email. Select a user, then compose title + message. Sends a single ADMIN_BROADCAST notification to that user.
- **Feedback:** Success banner showing "Notification sent to N users" or error message.
- **Warning Callout:** Amber info box explaining the impact of the action.
```

---

## 16. Notification System

```markdown
# Feature: Full Notification System (Likes, Comments, Follows)

### Database (SQL Migration — Phase 12)
- Create `likes` table: id, user_id, post_id, created_at. Unique constraint on (user_id, post_id). RLS: anyone can view, users insert/delete own.
- Create `comments` table: id, user_id, post_id, content, created_at. RLS: anyone can view, users insert/delete own.
- Add `status` column to `follows` table: TEXT CHECK ('pending','accepted'), DEFAULT 'accepted'. Existing rows unaffected.
- Evolve `notifications` table:
  - Add `actor_id` (UUID FK → profiles).
  - Add `resource_id` (UUID, nullable).
  - Widen type CHECK to include: 'LIKE', 'COMMENT', 'FOLLOW', 'FOLLOW_REQUEST', 'ADMIN_BROADCAST' (plus existing: 'info', 'admin_edit', 'society_transfer', 'follow', 'mention').
  - Make `title` nullable.
  - Add delete policy for users on own notifications.
  - Add insert policy for authenticated users.
  - Enable Realtime publication.

### Triggers (PL/pgSQL)
- `handle_new_like()`: AFTER INSERT on likes. Looks up post owner. If owner ≠ liker, inserts a LIKE notification with actor_id = liker, resource_id = post_id. Security definer.
- `handle_new_comment()`: AFTER INSERT on comments. Looks up post owner. If owner ≠ commenter, inserts a COMMENT notification with message = first 100 chars of comment. Security definer.
- `handle_new_follow()`: BEFORE INSERT on follows. Checks `is_private` on target profile. If private → set NEW.status = 'pending', insert FOLLOW_REQUEST notification. If public → set NEW.status = 'accepted', insert FOLLOW notification. Security definer.

### NotificationsProvider (React Context)
- Fetch notifications with Supabase `.select()` joining `profiles` (as actor) and `posts` (as post) via FK relationships.
- Fallback query without joins if FK names don't match.
- Subscribe to Supabase Realtime INSERT events on `notifications` table, filtered by `user_id = current user`. On new event, re-fetch to get joined data.
- Expose: `notifications`, `unreadCount`, `loading`, `markAsRead(id)`, `markAllAsRead()`, `removeNotification(id)`, `refresh()`.
- Optimistic updates: UI updates before the DB round-trip completes.

### NotificationsPage (`/notifications`)
- Header with "Notifications" title, unread count badge, and "Mark all read" button.
- NotificationRow component handles all types:
  - LIKE: Red heart icon, "[Name] liked your post.", post thumbnail on right.
  - COMMENT: Blue message icon, "[Name] commented: 'preview…'", post thumbnail on right.
  - FOLLOW: Indigo user-plus icon, "[Name] started following you.", "Follow Back" button.
  - FOLLOW_REQUEST: Amber user-plus icon, "[Name] requested to follow you.", "Confirm" + "Delete" buttons.
  - ADMIN_BROADCAST: Purple megaphone avatar (no actor photo), bold title if present, "Admin [message]" text.
- Accept follow request: updates `follows.status` to 'accepted', removes the notification.
- Decline follow request: deletes the `follows` row, removes the notification.
- Follow back: inserts a new `follows` row.
- Unread indicator: blue dot + subtle indigo background tint.
- Empty state: Bell icon with "No notifications yet" message.

### Nav Integration
- Desktop sidebar: Bell icon with unread count badge.
- Mobile header: Bell button with dynamic badge (count number, or "9+" if > 9). Tap navigates to `/notifications`.
- AuthenticatedLayout: Add `/notifications` ↔ `notifications` tab mapping.
```

---

## 17. Settings & Privacy

```markdown
# Feature: Settings & Privacy

- **Privacy Toggle:** Add an `is_private` boolean column to `profiles` (default false). When true, new followers go through a request flow (FOLLOW_REQUEST notification + pending status) instead of instant follow.
- **Help & Support:** Create a `support_tickets` table (id, user_id, subject, message, status, created_at, updated_at). Build a user-facing form to submit tickets. Admin views/resolves them from the Support tab.
- **SettingsBottomSheet:** Mobile drawer with links to Edit Profile, Privacy settings, Help & Support, and Logout.
```

---

## 18. Database & Infrastructure

```markdown
# Feature: Supabase Database Setup

### Migration File (001_profiles_reports.sql — Idempotent)
All schema changes use the pattern:
    DO $$ BEGIN
      -- DDL statement here
    EXCEPTION WHEN others THEN NULL;
    END $$;
This ensures safe re-runs without errors.

### Core Tables
- `profiles` — id (FK auth.users), username, email, full_name, avatar_url, banner_url, bio, college, batch, graduation_year, birthday, status (pending/approved/denied/banned), role (user/admin), is_private, skills, social_links, created_at.
- `posts` — id, user_id, content, image_url, type, metadata, created_at.
- `likes` — id, user_id, post_id, created_at. Unique (user_id, post_id).
- `comments` — id, user_id, post_id, content, created_at.
- `follows` — id, follower_id, following_id, status (pending/accepted), created_at.
- `messages` — id, sender_id, receiver_id, content, type (text/image), is_read, created_at.
- `notifications` — id, user_id, actor_id, type, resource_id, title, message, is_read, metadata, created_at.
- `reports` — id, reporter_id, reported_id, reason, details, status (open/reviewed/resolved/dismissed), created_at.
- `societies` — id, name, description, logo_url, banner_url, college, owner_id, created_by, created_at.
- `internships` — id, company_name, role, stipend, location, apply_link, logo_url, created_at.
- `support_tickets` — id, user_id, subject, message, status (open/resolved), created_at, updated_at.
- `online_status` — id, user_id, is_online, last_seen.
- `banned_usernames` — id, username, reason, created_at.
- `banned_ips` — id, ip_address, reason, created_at.
- `ip_logs` — id, user_id, ip_address, event_type (signup/login), user_agent, created_at.

### Row Level Security
- Every table has RLS enabled.
- Common policies: "Users can view all" (SELECT), "Users can insert own" (INSERT where auth.uid() = user_id), "Users can update own" (UPDATE), "Users can delete own" (DELETE).
- Notifications: insert policy for authenticated users, delete policy for own notifications.

### Realtime
- `messages` and `notifications` tables added to `supabase_realtime` publication.

### Trigger Functions (security definer)
- `handle_new_like()` → LIKE notification.
- `handle_new_comment()` → COMMENT notification.
- `handle_new_follow()` → FOLLOW or FOLLOW_REQUEST notification.

### Provider Stack (main.tsx)
BrowserRouter
  → ThemeProvider
    → AuthProvider
      → ProfileProvider
        → UnreadMessagesProvider
          → NotificationsProvider
            → OnlinePresenceProvider
              → AppRouter
```

---

## 19. Performance & Bundle Optimization

```markdown
# Feature: Performance Optimization

- **Emoji Picker Swap:** Remove `emoji-picker-react` dependency (~309 KB chunk). Replace with a custom `NativeEmojiPicker.tsx` using native Unicode characters. Categories stored as simple string arrays. Search and recent emojis via localStorage. Result: JS bundle dropped from ~1030 KB to ~732 KB.
- **Optimistic UI Updates:** Notification mark-as-read and delete update local state immediately, then fire the Supabase mutation in the background.
- **Fallback Queries:** If a Supabase join query fails (e.g., FK naming mismatch), gracefully fall back to a simpler query without joins.
- **Lazy Loading:** Emoji categories load their content only when the tab is activated, not all upfront.
- **localStorage Caching:** Theme preference, recent emojis, and other small state persisted locally to avoid unnecessary API calls on reload.
```

---

## 20. IP Tracking & Security

```markdown
# Feature: IP Tracking & Banning

- **ip_logs Table:** Records user_id, ip_address, user_agent, and event_type ('signup' | 'login') on every authentication event.
- **Admin IP View:** In the Users tab, each user row is expandable to show their IP log history.
- **banned_ips Table:** Admin can ban an IP address with a reason. On login, the system checks if the IP is banned and blocks access.
- **banned_usernames Table:** Admin can ban specific usernames. Sign-up checks against this list and rejects banned usernames.
```

---

*Archive created: 16 February 2026*
