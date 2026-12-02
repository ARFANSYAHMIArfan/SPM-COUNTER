import React from 'react';
import { CalendarDays } from 'lucide-react';

interface TopBarProps {
  onOpenOriginalSchedule: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenOriginalSchedule }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-slate-50/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B121B]/90">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#countdown"
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 rounded"
        >
          SPM 2026
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <a
            href="#countdown"
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500 rounded"
          >
            Countdown
          </a>
          <a
            href="#schedule"
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500 rounded"
          >
            Schedule
          </a>
          <a
            href="#prayers"
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500 rounded"
          >
            Prayers
          </a>
          <a
            href="#notes"
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500 rounded"
          >
            Notes
          </a>
          <a
            href="#tasks"
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500 rounded"
          >
            Tasks
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenOriginalSchedule}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
          >
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>View Timetable</span>
          </button>
        </div>
      </div>
    </header>
  );
};
