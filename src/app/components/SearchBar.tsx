import { Search } from "lucide-react";
import { useState } from "react";

export function SearchBar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="relative">
      <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${
        isFocused ? 'text-primary' : 'text-[#475569] dark:text-muted-foreground'
      }`} />
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="Search UniVerse..."
        className={`w-full rounded-xl pl-12 pr-4 py-3 text-foreground transition-all ${
          isFocused
            ? 'bg-card border-2 border-primary'
            : 'bg-muted border-0'
        } placeholder:text-[#94A3B8] dark:placeholder:text-muted-foreground focus:outline-none`}
      />
    </div>
  );
}