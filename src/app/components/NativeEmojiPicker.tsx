import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Search, X, Clock, SmilePlus, Heart, Coffee, Plane, Lightbulb, Flag, Hash } from "lucide-react";

// emoji data (all native unicode)

interface EmojiItem {
  e: string;   // emoji character
  n: string;   // name (for search)
}

const CATEGORIES: { id: string; label: string; icon: React.ElementType; emojis: EmojiItem[] }[] = [
  {
    id: "smileys",
    label: "Smileys & People",
    icon: SmilePlus,
    emojis: [
      { e: "😀", n: "grinning" }, { e: "😃", n: "smiley" }, { e: "😄", n: "smile" },
      { e: "😁", n: "grin" }, { e: "😆", n: "laughing" }, { e: "😅", n: "sweat smile" },
      { e: "🤣", n: "rofl" }, { e: "😂", n: "joy" }, { e: "🙂", n: "slightly smiling" },
      { e: "🙃", n: "upside down" }, { e: "😉", n: "wink" }, { e: "😊", n: "blush" },
      { e: "😇", n: "innocent" }, { e: "🥰", n: "smiling hearts" }, { e: "😍", n: "heart eyes" },
      { e: "🤩", n: "star struck" }, { e: "😘", n: "kissing heart" }, { e: "😗", n: "kissing" },
      { e: "😚", n: "kissing closed" }, { e: "😙", n: "kissing smiling" }, { e: "🥲", n: "smiling tear" },
      { e: "😋", n: "yum" }, { e: "😛", n: "stuck out tongue" }, { e: "😜", n: "winking tongue" },
      { e: "🤪", n: "zany" }, { e: "😝", n: "squinting tongue" }, { e: "🤑", n: "money mouth" },
      { e: "🤗", n: "hugging" }, { e: "🤭", n: "hand over mouth" }, { e: "🤫", n: "shushing" },
      { e: "🤔", n: "thinking" }, { e: "🫡", n: "saluting" }, { e: "🤐", n: "zipper mouth" },
      { e: "🤨", n: "raised eyebrow" }, { e: "😐", n: "neutral" }, { e: "😑", n: "expressionless" },
      { e: "😶", n: "no mouth" }, { e: "🫥", n: "dotted line" }, { e: "😏", n: "smirk" },
      { e: "😒", n: "unamused" }, { e: "🙄", n: "eye roll" }, { e: "😬", n: "grimacing" },
      { e: "🤥", n: "lying" }, { e: "😌", n: "relieved" }, { e: "😔", n: "pensive" },
      { e: "😪", n: "sleepy" }, { e: "🤤", n: "drooling" }, { e: "😴", n: "sleeping" },
      { e: "😷", n: "mask" }, { e: "🤒", n: "thermometer" }, { e: "🤕", n: "head bandage" },
      { e: "🤢", n: "nauseated" }, { e: "🤮", n: "vomiting" }, { e: "🥵", n: "hot" },
      { e: "🥶", n: "cold" }, { e: "🥴", n: "woozy" }, { e: "😵", n: "dizzy" },
      { e: "🤯", n: "exploding head" }, { e: "🤠", n: "cowboy" }, { e: "🥳", n: "partying" },
      { e: "🥸", n: "disguised" }, { e: "😎", n: "sunglasses" }, { e: "🤓", n: "nerd" },
      { e: "🧐", n: "monocle" }, { e: "😕", n: "confused" }, { e: "🫤", n: "diagonal mouth" },
      { e: "😟", n: "worried" }, { e: "🙁", n: "slightly frowning" }, { e: "😮", n: "open mouth" },
      { e: "😯", n: "hushed" }, { e: "😲", n: "astonished" }, { e: "😳", n: "flushed" },
      { e: "🥺", n: "pleading" }, { e: "🥹", n: "holding back tears" }, { e: "😦", n: "frowning open" },
      { e: "😧", n: "anguished" }, { e: "😨", n: "fearful" }, { e: "😰", n: "anxious sweat" },
      { e: "😥", n: "sad relieved" }, { e: "😢", n: "cry" }, { e: "😭", n: "sob" },
      { e: "😱", n: "scream" }, { e: "😖", n: "confounded" }, { e: "😣", n: "persevere" },
      { e: "😞", n: "disappointed" }, { e: "😓", n: "downcast sweat" }, { e: "😩", n: "weary" },
      { e: "😫", n: "tired" }, { e: "🥱", n: "yawning" }, { e: "😤", n: "triumph" },
      { e: "😡", n: "rage" }, { e: "😠", n: "angry" }, { e: "🤬", n: "cursing" },
      { e: "😈", n: "smiling horns" }, { e: "👿", n: "angry horns" }, { e: "💀", n: "skull" },
      { e: "☠️", n: "skull crossbones" }, { e: "💩", n: "poop" }, { e: "🤡", n: "clown" },
      { e: "👹", n: "ogre" }, { e: "👺", n: "goblin" }, { e: "👻", n: "ghost" },
      { e: "👽", n: "alien" }, { e: "👾", n: "space invader" }, { e: "🤖", n: "robot" },
      { e: "😺", n: "smiley cat" }, { e: "😸", n: "smile cat" }, { e: "😹", n: "joy cat" },
      { e: "😻", n: "heart eyes cat" }, { e: "😼", n: "smirk cat" }, { e: "😽", n: "kissing cat" },
      { e: "🙀", n: "weary cat" }, { e: "😿", n: "crying cat" }, { e: "😾", n: "pouting cat" },
    ],
  },
  {
    id: "gestures",
    label: "Hands & Gestures",
    icon: Hash,
    emojis: [
      { e: "👋", n: "wave" }, { e: "🤚", n: "raised back" }, { e: "🖐️", n: "hand spread" },
      { e: "✋", n: "raised hand" }, { e: "🖖", n: "vulcan" }, { e: "🫱", n: "rightward" },
      { e: "🫲", n: "leftward" }, { e: "🫳", n: "palm down" }, { e: "🫴", n: "palm up" },
      { e: "👌", n: "ok hand" }, { e: "🤌", n: "pinched fingers" }, { e: "🤏", n: "pinching" },
      { e: "✌️", n: "victory" }, { e: "🤞", n: "crossed fingers" }, { e: "🫰", n: "hand with index and thumb crossed" },
      { e: "🤟", n: "love you" }, { e: "🤘", n: "rock" }, { e: "🤙", n: "call me" },
      { e: "👈", n: "point left" }, { e: "👉", n: "point right" }, { e: "👆", n: "point up" },
      { e: "🖕", n: "middle finger" }, { e: "👇", n: "point down" }, { e: "☝️", n: "index up" },
      { e: "🫵", n: "pointing at viewer" }, { e: "👍", n: "thumbs up" }, { e: "👎", n: "thumbs down" },
      { e: "✊", n: "raised fist" }, { e: "👊", n: "fist bump" }, { e: "🤛", n: "left fist" },
      { e: "🤜", n: "right fist" }, { e: "👏", n: "clap" }, { e: "🙌", n: "raised hands" },
      { e: "🫶", n: "heart hands" }, { e: "👐", n: "open hands" }, { e: "🤲", n: "palms up" },
      { e: "🤝", n: "handshake" }, { e: "🙏", n: "pray" }, { e: "✍️", n: "writing" },
      { e: "💅", n: "nail polish" }, { e: "🤳", n: "selfie" }, { e: "💪", n: "flexed biceps" },
    ],
  },
  {
    id: "hearts",
    label: "Hearts & Love",
    icon: Heart,
    emojis: [
      { e: "❤️", n: "red heart" }, { e: "🧡", n: "orange heart" }, { e: "💛", n: "yellow heart" },
      { e: "💚", n: "green heart" }, { e: "💙", n: "blue heart" }, { e: "💜", n: "purple heart" },
      { e: "🖤", n: "black heart" }, { e: "🤍", n: "white heart" }, { e: "🤎", n: "brown heart" },
      { e: "💔", n: "broken heart" }, { e: "❤️‍🔥", n: "heart on fire" }, { e: "❤️‍🩹", n: "mending heart" },
      { e: "💕", n: "two hearts" }, { e: "💞", n: "revolving hearts" }, { e: "💓", n: "heartbeat" },
      { e: "💗", n: "growing heart" }, { e: "💖", n: "sparkling heart" }, { e: "💘", n: "cupid" },
      { e: "💝", n: "gift heart" }, { e: "💟", n: "heart decoration" }, { e: "🫀", n: "anatomical heart" },
      { e: "💌", n: "love letter" }, { e: "💐", n: "bouquet" }, { e: "🌹", n: "rose" },
      { e: "🥀", n: "wilted flower" }, { e: "💋", n: "kiss mark" }, { e: "💍", n: "ring" },
    ],
  },
  {
    id: "food",
    label: "Food & Drink",
    icon: Coffee,
    emojis: [
      { e: "🍎", n: "apple" }, { e: "🍐", n: "pear" }, { e: "🍊", n: "orange" },
      { e: "🍋", n: "lemon" }, { e: "🍌", n: "banana" }, { e: "🍉", n: "watermelon" },
      { e: "🍇", n: "grapes" }, { e: "🍓", n: "strawberry" }, { e: "🫐", n: "blueberries" },
      { e: "🍈", n: "melon" }, { e: "🍒", n: "cherries" }, { e: "🍑", n: "peach" },
      { e: "🥭", n: "mango" }, { e: "🍍", n: "pineapple" }, { e: "🥥", n: "coconut" },
      { e: "🥝", n: "kiwi" }, { e: "🍅", n: "tomato" }, { e: "🫒", n: "olive" },
      { e: "🥑", n: "avocado" }, { e: "🍕", n: "pizza" }, { e: "🍔", n: "hamburger" },
      { e: "🍟", n: "fries" }, { e: "🌭", n: "hot dog" }, { e: "🥪", n: "sandwich" },
      { e: "🌮", n: "taco" }, { e: "🌯", n: "burrito" }, { e: "🍜", n: "ramen" },
      { e: "🍝", n: "spaghetti" }, { e: "🍣", n: "sushi" }, { e: "🍩", n: "doughnut" },
      { e: "🍪", n: "cookie" }, { e: "🎂", n: "birthday cake" }, { e: "🍰", n: "shortcake" },
      { e: "🧁", n: "cupcake" }, { e: "🍫", n: "chocolate" }, { e: "🍿", n: "popcorn" },
      { e: "☕", n: "coffee" }, { e: "🍵", n: "tea" }, { e: "🥤", n: "cup straw" },
      { e: "🧃", n: "juice box" }, { e: "🍺", n: "beer" }, { e: "🍻", n: "clinking beers" },
      { e: "🥂", n: "champagne glasses" }, { e: "🍷", n: "wine" }, { e: "🧋", n: "bubble tea" },
    ],
  },
  {
    id: "travel",
    label: "Travel & Places",
    icon: Plane,
    emojis: [
      { e: "🚗", n: "car" }, { e: "🚕", n: "taxi" }, { e: "🚌", n: "bus" },
      { e: "🏎️", n: "racing car" }, { e: "🚀", n: "rocket" }, { e: "✈️", n: "airplane" },
      { e: "🚂", n: "locomotive" }, { e: "🚢", n: "ship" }, { e: "🏠", n: "house" },
      { e: "🏫", n: "school" }, { e: "🏢", n: "office" }, { e: "🏥", n: "hospital" },
      { e: "⛪", n: "church" }, { e: "🕌", n: "mosque" }, { e: "🏛️", n: "classical" },
      { e: "🌍", n: "globe europe" }, { e: "🌎", n: "globe americas" }, { e: "🌏", n: "globe asia" },
      { e: "🗺️", n: "world map" }, { e: "🏔️", n: "snow mountain" }, { e: "⛰️", n: "mountain" },
      { e: "🌋", n: "volcano" }, { e: "🏝️", n: "island" }, { e: "🏖️", n: "beach" },
      { e: "🌅", n: "sunrise" }, { e: "🌄", n: "sunrise mountain" }, { e: "🌃", n: "night stars" },
      { e: "🌉", n: "bridge at night" }, { e: "🎡", n: "ferris wheel" }, { e: "🎢", n: "roller coaster" },
    ],
  },
  {
    id: "objects",
    label: "Objects & Symbols",
    icon: Lightbulb,
    emojis: [
      { e: "💻", n: "laptop" }, { e: "🖥️", n: "desktop" }, { e: "📱", n: "phone" },
      { e: "⌨️", n: "keyboard" }, { e: "🖱️", n: "mouse" }, { e: "💾", n: "floppy disk" },
      { e: "📸", n: "camera flash" }, { e: "🎥", n: "movie camera" }, { e: "🔋", n: "battery" },
      { e: "💡", n: "light bulb" }, { e: "🔧", n: "wrench" }, { e: "🔨", n: "hammer" },
      { e: "⚙️", n: "gear" }, { e: "🧲", n: "magnet" }, { e: "🧪", n: "test tube" },
      { e: "🔬", n: "microscope" }, { e: "🔭", n: "telescope" }, { e: "📡", n: "satellite" },
      { e: "🎓", n: "graduation cap" }, { e: "📚", n: "books" }, { e: "📖", n: "open book" },
      { e: "📝", n: "memo" }, { e: "✏️", n: "pencil" }, { e: "📎", n: "paperclip" },
      { e: "📌", n: "pin" }, { e: "🔑", n: "key" }, { e: "🔒", n: "lock" },
      { e: "🏆", n: "trophy" }, { e: "🎯", n: "direct hit" }, { e: "🎮", n: "video game" },
      { e: "🎲", n: "dice" }, { e: "🧩", n: "puzzle" }, { e: "🎵", n: "musical note" },
      { e: "🎶", n: "musical notes" }, { e: "🎤", n: "microphone" }, { e: "🎧", n: "headphones" },
      { e: "🎸", n: "guitar" }, { e: "🎹", n: "piano" }, { e: "🥁", n: "drum" },
      { e: "🎪", n: "circus tent" }, { e: "🎨", n: "art palette" }, { e: "🎬", n: "clapper" },
    ],
  },
  {
    id: "flags",
    label: "Celebrations & Flags",
    icon: Flag,
    emojis: [
      { e: "🎉", n: "party popper" }, { e: "🎊", n: "confetti ball" }, { e: "🎈", n: "balloon" },
      { e: "🎁", n: "gift" }, { e: "🎀", n: "ribbon" }, { e: "🎗️", n: "reminder ribbon" },
      { e: "🏅", n: "sports medal" }, { e: "🥇", n: "gold medal" }, { e: "🥈", n: "silver medal" },
      { e: "🥉", n: "bronze medal" }, { e: "⭐", n: "star" }, { e: "🌟", n: "glowing star" },
      { e: "💫", n: "dizzy star" }, { e: "✨", n: "sparkles" }, { e: "🔥", n: "fire" },
      { e: "💯", n: "hundred" }, { e: "💥", n: "boom" }, { e: "⚡", n: "zap" },
      { e: "🌈", n: "rainbow" }, { e: "☀️", n: "sun" }, { e: "🌙", n: "crescent moon" },
      { e: "⚽", n: "soccer" }, { e: "🏀", n: "basketball" }, { e: "🏈", n: "football" },
      { e: "⚾", n: "baseball" }, { e: "🎾", n: "tennis" }, { e: "🏐", n: "volleyball" },
      { e: "🏓", n: "ping pong" }, { e: "🏸", n: "badminton" }, { e: "🥊", n: "boxing" },
      { e: "✅", n: "check mark" }, { e: "❌", n: "cross mark" }, { e: "❓", n: "question" },
      { e: "❗", n: "exclamation" }, { e: "💬", n: "speech bubble" }, { e: "👁️‍🗨️", n: "eye in speech" },
      { e: "🚩", n: "red flag" }, { e: "🏁", n: "checkered flag" }, { e: "🏳️", n: "white flag" },
      { e: "🇮🇳", n: "india flag" }, { e: "🇺🇸", n: "us flag" }, { e: "🇬🇧", n: "uk flag" },
    ],
  },
];

// recent emojis from localStorage
const RECENT_KEY = "universe_recent_emojis";
const MAX_RECENT = 24;

function getRecentEmojis(): string[] {
  try {
    const stored = localStorage.getItem(RECENT_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function addRecentEmoji(emoji: string) {
  try {
    const recent = getRecentEmojis().filter((e) => e !== emoji);
    recent.unshift(emoji);
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
  } catch {
    // ignore storage errors
  }
}



interface NativeEmojiPickerProps {
  open: boolean;
  onClose: () => void;
  onEmojiClick: (emoji: string) => void;
  className?: string;
}

export function NativeEmojiPicker({ open, onClose, onEmojiClick, className = "" }: NativeEmojiPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("smileys");
  const [recent, setRecent] = useState<string[]>(getRecentEmojis);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  // Reset search state when opening
  useEffect(() => {
    if (open) {
      setSearch("");
      setRecent(getRecentEmojis());
    }
  }, [open]);

  const handleSelect = useCallback(
    (emoji: string) => {
      addRecentEmoji(emoji);
      setRecent(getRecentEmojis());
      onEmojiClick(emoji);
    },
    [onEmojiClick],
  );

  // Filtered emojis for search
  const filteredEmojis = useMemo(() => {
    if (!search.trim()) return null;
    const q = search.toLowerCase();
    const results: EmojiItem[] = [];
    for (const cat of CATEGORIES) {
      for (const em of cat.emojis) {
        if (em.n.includes(q) || em.e === q) {
          results.push(em);
        }
      }
    }
    return results;
  }, [search]);

  if (!open) return null;

  const activeEmojis = filteredEmojis ?? CATEGORIES.find((c) => c.id === activeCategory)?.emojis ?? [];

  return (
    <div
      ref={ref}
      className={`bg-card border border-border rounded-xl shadow-lg overflow-hidden ${className}`}
      style={{ width: 320, maxHeight: 380 }}
    >
      {/* Search */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search emoji..."
            className="w-full pl-8 pr-8 py-1.5 text-sm bg-accent/50 border border-border rounded-lg outline-none focus:border-primary transition-colors text-foreground placeholder:text-muted-foreground"
            autoFocus
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category tabs (hidden during search) */}
      {!search && (
        <div className="flex items-center gap-0.5 px-2 border-b border-border">
          {/* Recent tab */}
          {recent.length > 0 && (
            <button
              onClick={() => setActiveCategory("recent")}
              className={`p-1.5 rounded-md transition-colors ${
                activeCategory === "recent"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
              title="Recently used"
            >
              <Clock className="w-4 h-4" />
            </button>
          )}
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`p-1.5 rounded-md transition-colors ${
                  activeCategory === cat.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }`}
                title={cat.label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      )}

      {/* Emoji grid */}
      <div className="overflow-y-auto px-2 py-2" style={{ maxHeight: 260 }}>
        {/* Category label */}
        {!search && (
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-1.5">
            {activeCategory === "recent"
              ? "Recently Used"
              : CATEGORIES.find((c) => c.id === activeCategory)?.label}
          </p>
        )}
        {search && filteredEmojis?.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No emojis found</p>
        )}

        <div className="grid grid-cols-8 gap-0.5">
          {activeCategory === "recent" && !search
            ? recent.map((emoji, i) => (
                <EmojiButton key={`r-${i}`} emoji={emoji} onClick={handleSelect} />
              ))
            : activeEmojis.map((em, i) => (
                <EmojiButton key={`${em.e}-${i}`} emoji={em.e} onClick={handleSelect} />
              ))}
        </div>
      </div>
    </div>
  );
}

function EmojiButton({ emoji, onClick }: { emoji: string; onClick: (e: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onClick(emoji)}
      className="w-9 h-9 flex items-center justify-center text-xl rounded-lg hover:bg-accent active:scale-90 transition-all cursor-pointer select-none"
      title={emoji}
    >
      {emoji}
    </button>
  );
}
