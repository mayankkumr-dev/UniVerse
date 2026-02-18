import { TrendingUp, Hash } from "lucide-react";

interface Hashtag {
  tag: string;
  posts: number;
}

const trendingHashtags: Hashtag[] = [
  { tag: "TechFest2026", posts: 1234 },
  { tag: "PlacementSeason", posts: 987 },
  { tag: "CampusLife", posts: 756 },
];

export function TrendingWidget() {
  return (
    <div className="glass-card border rounded-2xl p-5 transition-all">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
        <TrendingUp className="w-4 h-4 text-blue-600" />
        Trending in IPU
      </h3>
      <div className="space-y-3">
        {trendingHashtags.map((item, index) => (
          <div
            key={index}
            className="group cursor-pointer p-3 rounded-xl hover:bg-blue-50/50 dark:hover:bg-blue-500/5 transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-2">
                <Hash className="w-4 h-4 text-blue-500 mt-0.5" />
                <div>
                    className="text-sm font-medium text-foreground group-hover:text-blue-600 transition-colors"
                    {item.tag}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {item.posts.toLocaleString()} posts
                  </p>
                </div>
              </div>
              <span className="text-xl text-muted-foreground">
                {index + 1}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}