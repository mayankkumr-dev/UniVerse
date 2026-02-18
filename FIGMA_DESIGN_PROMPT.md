# UniVerse - Complete Figma Design Prompt

## 🎨 Design System Overview

### Brand Identity
- **App Name**: UniVerse
- **Target Audience**: College Students (Gen-Z)
- **Design Philosophy**: Modern, Clean, Instagram-meets-LinkedIn aesthetic

### Color Palette

#### Dark Mode (Primary)
- **Background**: Deep Slate/Charcoal (#0F172A, #1E293B)
- **Surface**: Slate-800 (#1E293B)
- **Accent Primary**: Electric Indigo (#6366F1, #4F46E5)
- **Accent Secondary**: Neon Purple (#A855F7, #9333EA)
- **Text Primary**: White (#FFFFFF)
- **Text Secondary**: Slate-300 (#CBD5E1)
- **Text Muted**: Slate-400 (#94A3B8)

#### Light Mode
- **Background**: Soft Off-White (#FAFAFA, #F8FAFC)
- **Surface**: Pure White (#FFFFFF)
- **Accent Primary**: Rich Indigo (#6366F1, #4F46E5)
- **Accent Secondary**: Purple (#A855F7)
- **Text Primary**: Slate-900 (#0F172A)
- **Text Secondary**: Slate-600 (#475569)
- **Text Muted**: Slate-500 (#64748B)

#### System Colors
- **Success**: Green (#10B981)
- **Error**: Red (#EF4444)
- **Warning**: Amber (#F59E0B)
- **Info**: Blue (#3B82F6)
- **Border Light**: #E2E8F0
- **Border Dark**: Slate-700 (#334155)

### Typography
- **Primary Font**: Inter, SF Pro Display, or Poppins
- **Headings**: 600-700 weight, 24-32px
- **Body Text**: 400 weight, 14-16px
- **Captions**: 400 weight, 12-14px
- **Buttons**: 500-600 weight, 14-16px

### Spacing System
- **Base Unit**: 4px
- **Small**: 8px
- **Medium**: 16px
- **Large**: 24px
- **XL**: 32px
- **Container Padding**: 16px (mobile), 24px (desktop)

### Border Radius
- **Small**: 8px (buttons, inputs)
- **Medium**: 12px (cards, modals)
- **Large**: 16px (major components)
- **XL**: 24px (special elements)
- **Full**: 9999px (circular avatars, pills)

---

## 📱 Screen Designs Required

### 1. **Mobile Home Feed** (375x812px - iPhone 13 Pro)

#### Top Header (Fixed)
- **Height**: 56px
- **Background**: White (light) / Slate-900 (dark)
- **Border Bottom**: 1px solid #E2E8F0
- **Content**:
  - Left: "UniVerse" logo (Indigo gradient)
  - Right: Message icon (with red notification badge "3")

#### Horizontal Stories Bar
- **Height**: 110px
- **Background**: White
- **Layout**: Horizontal scroll
- **Story Item**:
  - Avatar: 64px circle
  - Border: 2px gradient (Indigo → Purple) for unread
  - Border: Grey for viewed
  - Label: Username (12px, truncate at 10 chars)
  - First item: "Your Story" with + icon

#### Main Feed
- **Post Card** (repeat 3-5 times):
  - Avatar (40px) + Name (bold) + College name (grey)
  - Post content (16px line height 1.5)
  - Image (16:9 ratio, rounded 12px)
  - Tags (pill shape, Indigo background)
  - Action bar: Heart + Comment + Share icons
  - "2h ago" timestamp

- **Event Card** (1-2 items):
  - Society badge + "Posted 3h ago"
  - Event title (bold, 18px)
  - Event image (cover)
  - Date, Time, Location row
  - "234 Registered" + Register button (Indigo)

#### Bottom Navigation (Fixed, Height: 64px)
**CRITICAL: Exact 5-icon layout**
1. **Home** - House icon (filled when active in Indigo-600)
2. **Chat** - MessageCircle icon (filled style, always filled)
3. **Create** - Large floating + button (56px, Indigo-600 bg, elevated -24px)
4. **Profile** - 32px circular avatar (Indigo-600 ring when active)
5. **Menu** - Hamburger icon (3 horizontal lines)

- **Background**: White
- **Border Top**: 1px solid #E2E8F0
- **Labels**: 10px font below each icon
- **Active State**: Indigo-600 color

---

### 2. **Messages Screen** (List View)

#### Header
- **Left**: Back arrow (mobile only)
- **Center**: "Messages" (bold, 20px)
- **Right**: Pencil icon (New Chat)
- **Background**: White with backdrop blur
- **Border Bottom**: 1px solid #E2E8F0

#### Message Thread List
Each row contains:
- **Avatar**: 48px circle (left)
- **Name**: Bold, 14px (top)
- **Last Message**: Grey, 14px, truncated (bottom)
- **Time**: Grey, 12px (top right)
- **Unread Badge**: 10px Indigo-600 dot (right side)
- **Row Height**: ~72px
- **Border**: 1px solid #E2E8F0 between rows
- **Hover State**: Light grey background

Include 8-10 realistic conversations:
- "Sarah Chen" - "Hey! Did you finish the CS project?" - "2m"
- "Alex Kumar" - "Thanks for the collaboration!..." - "15m"
- etc.

---

### 3. **Individual Chat Screen** (1-on-1 Messaging)

#### Header
- **Left**: Back arrow + Avatar (40px) + Name (bold)
- **Sub-text**: "Active now" (green color)
- **Right**: Three dots menu
- **Background**: White with blur

#### Messages Area
- **Background**: Light grey (#F8FAFC)
- **Date Separator**: "Today" pill (centered, grey)
- **Received Messages** (left aligned):
  - Background: White
  - Border-radius: 18px (rounded-bl-sm for tail)
  - Max-width: 75%
  - Padding: 12px 16px
  - Shadow: subtle
  - Timestamp: 10px grey text

- **Sent Messages** (right aligned):
  - Background: Indigo-600
  - Text color: White
  - Border-radius: 18px (rounded-br-sm for tail)
  - Max-width: 75%
  - Timestamp: 10px light indigo text
  - Read receipt: Small checkmark icon

Include realistic conversation (8-10 messages):
- "Hey! How's the CS project going?"
- "Going great! Just finished the frontend part 🎉"
- etc.

#### Input Bar (Fixed Bottom)
- **Background**: White
- **Border Top**: 1px solid #E2E8F0
- **Icons** (left to right):
  - Emoji picker (smile icon)
  - Image attachment (image icon)
  - Text input (rounded-full, grey background)
  - Send button (Indigo-600 circle) OR Mic icon

---

### 4. **Settings Bottom Sheet** (Slide-up Modal)

#### Overlay
- **Background**: Black with 40% opacity
- **Animation**: Slide up from bottom

#### Sheet Content
- **Height**: Auto (fit content)
- **Background**: White (light) / Slate-800 (dark)
- **Border-radius**: Top corners 24px
- **Handle**: Grey pill at top (centered, 40px x 4px)

#### Menu Items (2 items)
1. **Saved**
   - Icon: Bookmark (left)
   - Text: "Saved" (16px, bold)
   - Arrow: Chevron-right (right)
   - Height: 60px

2. **Privacy and Settings**
   - Icon: Settings gear (left)
   - Text: "Privacy and Settings" (16px, bold)
   - Arrow: Chevron-right (right)
   - Height: 60px

- **Divider**: 1px solid #E2E8F0 between items
- **Padding**: 20px horizontal, 16px vertical

---

### 5. **Desktop Layout** (1440x900px)

#### 3-Column Grid Layout
- **Left Sidebar** (20% width - 288px):
  - UniVerse logo (top)
  - Navigation menu (vertical)
  - Home, Explore, Jobs, Societies, Saved, Profile
  - Each item: Icon + Label
  - Active state: Indigo background

- **Center Feed** (50% width - 720px):
  - Border left & right: 1px solid #E2E8F0
  - Stories bar (horizontal)
  - "What's on your mind?" card
  - Post feed (same as mobile)

- **Right Sidebar** (30% width - 432px):
  - Trending widget
  - Suggested Societies
  - Who to Follow
  - Upcoming Events
  - Footer links

#### Desktop Story Viewer Modal
- **Overlay**: Black 90% opacity
- **Story Container**: 
  - Width: 450px
  - Height: 800px (9:16 ratio)
  - Centered
  - Border-radius: 12px
  - Shadow: large

---

### 6. **User Profile Screen**

#### Cover Image
- **Height**: 200px (mobile), 300px (desktop)
- **Overlay**: Gradient from transparent to black

#### Profile Header
- **Avatar**: 96px circle (desktop), 80px (mobile)
- **Position**: Overlapping cover by 50%
- **Ring**: 4px white border
- **Edit Button**: Indigo, top right (if own profile)

#### Stats Row (Instagram-style)
- **Layout**: 3 columns
- **Items**:
  - **Connections**: "250" (bold) + "Connections" (grey)
  - **Posts**: "42" (bold) + "Posts" (grey)
  - **Followers**: "1.2K" (bold) + "Followers" (grey)

#### Badges Section
- **MAIT Student** (Blue badge, verified checkmark)
- **Tech Lead @ IOSD** (Purple badge)
- **5-Star Coder** (Yellow badge)

#### Tabs
- **Posts** | **Projects** | **Societies** | **Skills**
- Active tab: Indigo underline (3px)

---

### 7. **Post Type Selector Modal** (Create Post)

#### Modal Container
- **Background**: White (light) / Slate-800 (dark)
- **Width**: 90% (mobile), 500px (desktop)
- **Border-radius**: 20px
- **Shadow**: xlarge

#### Header
- **Title**: "Create Post" (bold, 20px, centered)
- **Close**: X icon (top right)

#### Post Type Grid (2x2)
1. **Project Showcase**
   - Icon: Lightbulb (Indigo)
   - Title: "Project"
   - Subtitle: "Share your work"

2. **Collaboration Request**
   - Icon: Users (Purple)
   - Title: "Collab"
   - Subtitle: "Find teammates"

3. **Doubt/Q&A**
   - Icon: HelpCircle (Blue)
   - Title: "Question"
   - Subtitle: "Ask the community"

4. **Poll**
   - Icon: BarChart (Green)
   - Title: "Poll"
   - Subtitle: "Get opinions"

---

## 🎯 Key Design Principles

### 1. **Visual Hierarchy**
- Use size, weight, and color to establish importance
- Primary actions: Indigo-600 buttons
- Secondary actions: Outline buttons
- Tertiary actions: Text links

### 2. **Consistency**
- Icon size: 20px (small), 24px (medium), 32px (large)
- Avatar sizes: 32px, 40px, 48px, 64px, 96px
- Card padding: 16px (mobile), 20px (desktop)

### 3. **Touch Targets**
- Minimum: 44x44px
- Recommended: 48x48px
- Bottom nav icons: 56x56px (including label)

### 4. **Animations**
- Transitions: 200-300ms ease-in-out
- Hover states: Scale 1.02 or background color change
- Active states: Scale 0.98

### 5. **Accessibility**
- Contrast ratio: Minimum 4.5:1 for text
- Focus indicators: 2px Indigo ring
- Alt text for all images

---

## 📐 Component Library to Create

### Atoms
1. **Button** (Primary, Secondary, Text)
2. **Input Field** (Text, Search, TextArea)
3. **Avatar** (Sizes: S, M, L, XL)
4. **Badge** (Status, Count, Label)
5. **Icon** (System icons, 20px/24px)
6. **Divider** (Horizontal, Vertical)

### Molecules
1. **Post Card** (Image, Text-only, Event)
2. **Story Item** (Viewed, Unread, Urgent)
3. **Message Row** (Read, Unread)
4. **Chat Bubble** (Sent, Received)
5. **Navigation Item** (Active, Inactive)
6. **Stat Counter** (Label + Number)

### Organisms
1. **Top Header** (Mobile, Desktop)
2. **Bottom Navigation** (5-icon layout)
3. **Stories Bar** (Horizontal scroll)
4. **Post Feed** (Infinite scroll)
5. **Settings Sheet** (Bottom modal)
6. **Profile Header** (Cover + Stats)

---

## 🎨 Export Guidelines

### Artboards
- **Mobile**: 375x812px (iPhone 13 Pro)
- **Tablet**: 768x1024px (iPad)
- **Desktop**: 1440x900px (Laptop)

### Export Assets
- **Icons**: SVG format
- **Images**: PNG with @2x and @3x versions
- **Logos**: SVG (vector)

### Naming Convention
```
[Component]/[Variant]/[State]
Example: 
- Button/Primary/Default
- Button/Primary/Hover
- Avatar/Medium/Online
```

---

## ✅ Deliverables Checklist

### Must-Have Screens (Mobile)
- [ ] Home Feed with Stories
- [ ] Messages List
- [ ] Individual Chat
- [ ] User Profile (Own)
- [ ] User Profile (Other)
- [ ] Create Post Modal
- [ ] Settings Bottom Sheet
- [ ] Explore/Search
- [ ] Placement Board

### Must-Have Screens (Desktop)
- [ ] 3-Column Home Layout
- [ ] Desktop Story Viewer Modal
- [ ] Messages (Split View)
- [ ] Profile (Full Layout)

### Components
- [ ] Complete Design System
- [ ] All UI Components Library
- [ ] Dark Mode Variants
- [ ] Light Mode Variants
- [ ] Responsive Breakpoints

### States
- [ ] Default states
- [ ] Hover states
- [ ] Active states
- [ ] Loading states
- [ ] Empty states
- [ ] Error states

---

## 🚀 Pro Tips for Figma

1. **Use Auto Layout** for all components
2. **Create Variants** for different states
3. **Set up Constraints** for responsive behavior
4. **Use Color/Text Styles** for consistency
5. **Create Component Library** for reusability
6. **Add Prototyping** for interactions
7. **Use Smart Animate** for smooth transitions
8. **Include Annotations** for developer handoff

---

## 📝 Additional Notes

- **Mobile-First Design**: Start with 375px width
- **Safe Areas**: Account for iPhone notch (top 44px)
- **Bottom Nav Clearance**: iOS safe area (bottom 34px)
- **Gesture Support**: Include swipe animations
- **Pull-to-Refresh**: Visual indicator at top
- **Infinite Scroll**: Loading spinner at bottom

---

This prompt should give any Figma designer everything they need to create a complete, production-ready design system for UniVerse! 🎨✨
