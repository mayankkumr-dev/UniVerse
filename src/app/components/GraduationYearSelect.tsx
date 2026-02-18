import { GraduationCap } from "lucide-react";
import { UseFormRegisterReturn } from "react-hook-form";

interface GraduationYearSelectProps {

  registration: UseFormRegisterReturn;
  error?: string;
}

// generates next 10 years dynamically
export function GraduationYearSelect({
  registration,
  error,
}: GraduationYearSelectProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear + i);

  return (
    <div>
      <label className="text-sm font-medium text-slate-700 dark:text-foreground mb-1.5 block">
        Graduation Year
      </label>
      <div className="relative">
        <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <select
          {...registration}
          className={`w-full h-11 pl-10 pr-4 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground text-sm outline-none transition-all appearance-none cursor-pointer ${
            error
              ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
              : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
          }`}
        >
          <option value="">Select graduation year</option>
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p className="text-xs text-red-600 mt-1.5">{error}</p>
      )}
    </div>
  );
}
