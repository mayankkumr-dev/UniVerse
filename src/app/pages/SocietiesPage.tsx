import { useState, useEffect, useMemo } from "react";
import { Search, Building2, Users, Loader2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { PullToRefresh } from "../components/PullToRefresh";

interface Society {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  banner_url: string | null;
  college: string | null;
  category: string | null;
  owner_id: string | null;
  created_at: string;
}

export default function SocietiesPage() {
  const [societies, setSocieties] = useState<Society[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchSocieties = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("societies")
      .select("*")
      .order("name", { ascending: true });
    setSocieties(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchSocieties();
  }, []);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return societies;
    const q = searchQuery.toLowerCase();
    return societies.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.category && s.category.toLowerCase().includes(q)) ||
        (s.college && s.college.toLowerCase().includes(q))
    );
  }, [societies, searchQuery]);

  const handleRefresh = async () => {
    await fetchSocieties();
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="pb-24 md:pb-6">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border p-4 md:p-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-4">
              <Building2 className="w-5 h-5" />
              Campus Societies
            </h2>
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search societies by name or category…"
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-sidebar-accent border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6">
          <div className="max-w-4xl mx-auto">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-accent flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">
                  {searchQuery ? "No societies found" : "No societies yet"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {searchQuery
                    ? `No results for "${searchQuery}". Try a different search.`
                    : "Society pages will appear here once they are created."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((s) => (
                  <div
                    key={s.id}
                    className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all group"
                  >
                    {/* Banner */}
                    <div className="h-28 bg-gradient-to-br from-primary/30 via-purple-500/20 to-indigo-500/30 relative">
                      {s.banner_url && (
                        <img
                          src={s.banner_url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      )}
                      {/* Logo overlay */}
                      <div className="absolute -bottom-5 left-4">
                        <div className="w-12 h-12 rounded-xl bg-card border-2 border-card shadow-md flex items-center justify-center overflow-hidden">
                          {s.logo_url ? (
                            <img src={s.logo_url} alt={s.name} className="w-full h-full object-cover" />
                          ) : (
                            <Building2 className="w-6 h-6 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="pt-8 px-4 pb-4">
                      <h3 className="font-semibold text-sm text-foreground truncate">{s.name}</h3>
                      {s.category && (
                        <span className="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                          {s.category}
                        </span>
                      )}
                      {s.description && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{s.description}</p>
                      )}
                      {s.college && (
                        <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {s.college}
                        </p>
                      )}
                      <button className="mt-3 w-full h-9 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-semibold transition-colors">
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PullToRefresh>
  );
}
