import { Building2, MapPin, Clock, IndianRupee, Briefcase } from "lucide-react";
import { useState } from "react";
import { JobCard } from "./JobCard";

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

const jobs: Job[] = [
  {
    id: "1",
    company: "Google",
    title: "Software Engineering Intern",
    location: "Remote",
    type: "Internship",
    branch: ["CSE", "IT"],
    stipend: "₹80,000/month",
    deadline: "Mar 15, 2026",
    daysLeft: 28,
  },
  {
    id: "2",
    company: "Microsoft",
    title: "Product Manager Intern",
    location: "Bangalore",
    type: "Internship",
    branch: ["CSE", "ECE", "MBA"],
    stipend: "₹70,000/month",
    deadline: "Mar 10, 2026",
    daysLeft: 23,
  },
  {
    id: "3",
    company: "Amazon",
    title: "SDE Full-time",
    location: "Hyderabad",
    type: "Full-time",
    branch: ["CSE", "IT"],
    stipend: "₹18 LPA",
    deadline: "Feb 25, 2026",
    daysLeft: 10,
  },
  {
    id: "4",
    company: "Tesla",
    title: "Embedded Systems Intern",
    location: "On-site",
    type: "Internship",
    branch: ["ECE", "EE"],
    stipend: "₹60,000/month",
    deadline: "Mar 20, 2026",
    daysLeft: 33,
  },
  {
    id: "5",
    company: "Adobe",
    title: "UX Design Intern",
    location: "Remote",
    type: "Internship",
    branch: ["Design", "CSE"],
    stipend: "₹50,000/month",
    deadline: "Mar 5, 2026",
    daysLeft: 18,
  },
];

export function PlacementBoard() {
  const [filters, setFilters] = useState({
    branch: "All",
    type: "All",
    location: "All",
  });

  const filteredJobs = jobs.filter((job) => {
    if (filters.branch !== "All" && !job.branch.includes(filters.branch)) return false;
    if (filters.type !== "All" && job.type !== filters.type) return false;
    if (filters.location !== "All" && job.location !== filters.location) return false;
    return true;
  });

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Filters Bar */}
      <div className="bg-card border border-border rounded-xl p-3 md:p-4 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row md:flex-wrap gap-3 md:gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs md:text-sm text-muted-foreground mb-2 block">Branch</label>
            <select
              value={filters.branch}
              onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-3 md:px-4 py-2.5 md:py-2 text-sm md:text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[48px]"
            >
              <option>All</option>
              <option>CSE</option>
              <option>ECE</option>
              <option>IT</option>
              <option>EE</option>
              <option>MBA</option>
              <option>Design</option>
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="text-xs md:text-sm text-muted-foreground mb-2 block">Type</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-3 md:px-4 py-2.5 md:py-2 text-sm md:text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[48px]"
            >
              <option>All</option>
              <option>Internship</option>
              <option>Full-time</option>
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="text-xs md:text-sm text-muted-foreground mb-2 block">Location</label>
            <select
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-3 md:px-4 py-2.5 md:py-2 text-sm md:text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[48px]"
            >
              <option>All</option>
              <option>Remote</option>
              <option>On-site</option>
              <option>Bangalore</option>
              <option>Hyderabad</option>
              <option>Delhi NCR</option>
            </select>
          </div>
        </div>
      </div>

      {/* Job Listings - Mobile Card View */}
      <div className="space-y-3">
        {filteredJobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>

      {filteredJobs.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No jobs found matching your filters.</p>
        </div>
      )}
    </div>
  );
}