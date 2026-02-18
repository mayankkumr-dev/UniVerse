import { Briefcase, TrendingUp } from "lucide-react";

interface Internship {
  id: string;
  company: string;
  role: string;
  type: string;
  applicants: number;
  logo?: string;
}

const internships: Internship[] = [
  {
    id: "1",
    company: "Google",
    role: "Software Engineering Intern",
    type: "Summer 2026",
    applicants: 2341,
  },
  {
    id: "2",
    company: "Microsoft",
    role: "Product Manager Intern",
    type: "Remote",
    applicants: 1876,
  },
  {
    id: "3",
    company: "Tesla",
    role: "Engineering Intern",
    type: "Full-time",
    applicants: 1543,
  },
  {
    id: "4",
    company: "Amazon",
    role: "SDE Intern",
    type: "Hybrid",
    applicants: 1234,
  },
];

export function TrendingInternships() {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 transition-all" style={{ boxShadow: 'var(--shadow-card)' }}>
      <h3 className="mb-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-secondary" />
        Trending Internships
      </h3>
      <div className="space-y-3">
        {internships.map((internship, index) => (
          <div
            key={internship.id}
            className="group cursor-pointer border border-border rounded-lg p-3 hover:border-secondary transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-foreground group-hover:text-secondary transition-colors truncate">
                  {internship.company}
                </h4>
                <p className="text-xs text-muted-foreground truncate">
                  {internship.role}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {internship.type}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {internship.applicants.toLocaleString()} applied
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="w-full mt-4 py-2 text-sm text-secondary hover:text-primary transition-colors">
        View All Opportunities →
      </button>
    </div>
  );
}