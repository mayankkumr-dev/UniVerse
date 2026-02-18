import { Building2, MapPin, Clock, IndianRupee, Briefcase } from "lucide-react";

interface Job {
  id: string;
  company: string;
  logo?: string;
  title: string;
  location: string;
  type: "Internship" | "Full-time";
  branch: string[];
  stipend: string;
  deadline: string;
  daysLeft: number;
}

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 md:p-5 backdrop-blur-sm hover:border-primary transition-all cursor-pointer group">
      <div className="flex items-start gap-3 md:gap-4">
        {/* Company Logo */}
        <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white flex-shrink-0">
          <Building2 className="w-6 h-6 md:w-7 md:h-7" />
        </div>

        {/* Job Details */}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-foreground group-hover:text-primary transition-colors text-sm md:text-base">
            {job.title}
          </h3>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">{job.company}</p>
          
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-2 md:mt-3 text-xs md:text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>{job.branch.join(", ")}</span>
            </div>
          </div>

          {/* Mobile: Chips at bottom */}
          <div className="flex items-center gap-2 mt-3">
            <div className="px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-primary/10 text-primary flex items-center gap-1.5 text-xs md:text-sm">
              <IndianRupee className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span className="font-medium">{job.stipend}</span>
            </div>
            
            <div
              className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 ${
                job.daysLeft <= 7
                  ? "bg-red-500/10 text-red-500"
                  : "bg-secondary/10 text-secondary"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{job.daysLeft}d left</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Apply Button on Mobile */}
      <button className="w-full mt-4 py-3 md:py-3.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-all min-h-[48px]">
        Apply Now
      </button>
    </div>
  );
}
