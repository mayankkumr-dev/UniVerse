import { UseFormRegisterReturn } from "react-hook-form";
import { Calendar } from "lucide-react";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

interface DateOfBirthSelectProps {
  monthRegistration: UseFormRegisterReturn;
  dayRegistration: UseFormRegisterReturn;
  yearRegistration: UseFormRegisterReturn;
  monthError?: string;
  dayError?: string;
  yearError?: string;
}

// three dropdowns: month, day, year (must be 13+)
export function DateOfBirthSelect({
  monthRegistration,
  dayRegistration,
  yearRegistration,
  monthError,
  dayError,
  yearError,
}: DateOfBirthSelectProps) {
  const currentYear = new Date().getFullYear();
  const minYear = currentYear - 100;
  const maxYear = currentYear - 13;

  // Generate years in descending order (most recent first)
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i);

  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  const hasError = monthError || dayError || yearError;

  return (
    <div>
      <label className="text-sm font-medium text-slate-700 dark:text-foreground mb-1.5 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-slate-400" />
        Date of Birth
      </label>

      <div className="grid grid-cols-3 gap-2">
        {/* Month */}
        <select
          {...monthRegistration}
          className={`h-11 px-3 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground text-sm outline-none transition-all appearance-none cursor-pointer ${
            monthError
              ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
              : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
          }`}
        >
          <option value="">Month</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={String(i + 1).padStart(2, "0")}>
              {m}
            </option>
          ))}
        </select>

        {/* Day */}
        <select
          {...dayRegistration}
          className={`h-11 px-3 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground text-sm outline-none transition-all appearance-none cursor-pointer ${
            dayError
              ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
              : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
          }`}
        >
          <option value="">Day</option>
          {days.map((d) => (
            <option key={d} value={String(d).padStart(2, "0")}>
              {d}
            </option>
          ))}
        </select>

        {/* Year */}
        <select
          {...yearRegistration}
          className={`h-11 px-3 rounded-xl border bg-slate-50 dark:bg-input text-slate-900 dark:text-foreground text-sm outline-none transition-all appearance-none cursor-pointer ${
            yearError
              ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
              : "border-slate-200 dark:border-border focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
          }`}
        >
          <option value="">Year</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {hasError && (
        <p className="text-xs text-red-600 mt-1.5">
          {monthError || dayError || yearError}
        </p>
      )}
    </div>
  );
}
