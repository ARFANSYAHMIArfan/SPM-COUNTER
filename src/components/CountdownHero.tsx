import React from 'react';
import { BookOpen, Moon, PinOff, Sun } from 'lucide-react';
import { STUDENT_PROFILE, type SubjectId } from '../data/spmSchedule';
import { padTwo, type CountdownSummary } from '../utils/spmCountdown';

interface CountdownHeroProps {
  summary: CountdownSummary;
  pinnedPaperId: string | null;
  onClearPin: () => void;
  onJumpToSubjectNotes: (subjectId: SubjectId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const CountdownHero: React.FC<CountdownHeroProps> = ({
  summary,
  pinnedPaperId,
  onClearPin,
  onJumpToSubjectNotes,
  theme,
  onToggleTheme,
}) => {
  const { targetPaper, targetStatus, breakdown } = summary;

  const statusHeadline =
    targetStatus === 'in-progress'
      ? 'Sedang Berlangsung · Masa Berbaki'
      : targetStatus === 'upcoming'
        ? pinnedPaperId
          ? 'Kertas Dipilih · Kiraan Masa'
          : 'Kertas Seterusnya · Kiraan Masa'
        : 'Alhamdulillah · Semua Kertas Selesai';

  return (
    <section
      id="countdown"
      aria-labelledby="hero-heading"
      className="border-b border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1824]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-10">
        {/* Student Identity & Theme Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
              {STUDENT_PROFILE.name}
            </span>
            <span className="whitespace-nowrap">
              <span aria-hidden="true" className="mr-2.5 text-slate-400">·</span>
              {STUDENT_PROFILE.classroom}
            </span>
            <span className="tabular-nums whitespace-nowrap">
              <span aria-hidden="true" className="mr-2.5 text-slate-400">·</span>
              {summary.totalPapers} kertas · {summary.totalExamDays} hari peperiksaan
            </span>
          </div>

          <div className="flex items-center gap-3">
            {pinnedPaperId && (
              <button
                type="button"
                onClick={onClearPin}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset to Next Paper</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to Daylight Study theme' : 'Switch to Midnight Study theme'
              }
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span>Daylight Study</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <span>Midnight Study</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Focal Split */}
        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
              {statusHeadline}
            </p>
            <h1
              id="hero-heading"
              className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl [text-wrap:balance]"
            >
              {targetPaper ? targetPaper.title : STUDENT_PROFILE.examTitle}
            </h1>

            {targetPaper ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {targetPaper.code}
                </span>
                <span className="whitespace-nowrap">
                  <span aria-hidden="true" className="mr-3 text-slate-400">·</span>
                  {targetPaper.dateLabel}
                </span>
                <span className="tabular-nums text-teal-700 dark:text-teal-300 whitespace-nowrap">
                  <span aria-hidden="true" className="mr-3 text-slate-400">·</span>
                  {targetPaper.timeLabel}
                </span>
              </div>
            ) : (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Setiap kertas peperiksaan SPM 2026 telah tamat. Semoga segala usaha dan doa
                membuahkan keputusan cemerlang buat Adam Rayyan.
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {targetPaper && (
                <button
                  type="button"
                  onClick={() => onJumpToSubjectNotes(targetPaper.subjectId)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Open Revision Notes</span>
                </button>
              )}
              <a
                href="#prayers"
                className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                Read Exam Doa
              </a>
            </div>
          </div>

          {/* Live Tabular Countdown Digits */}
          <div className="lg:col-span-5">
            <div
              data-testid="countdown-timer"
              aria-live="off"
              className="grid grid-cols-4 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/80 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0B121B]"
            >
              <div className="px-3 py-4 text-center sm:px-4 sm:py-5">
                <div className="font-mono-tabular text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                  {padTwo(breakdown.days)}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Hari
                </div>
              </div>
              <div className="px-3 py-4 text-center sm:px-4 sm:py-5">
                <div className="font-mono-tabular text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                  {padTwo(breakdown.hours)}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Jam
                </div>
              </div>
              <div className="px-3 py-4 text-center sm:px-4 sm:py-5">
                <div className="font-mono-tabular text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                  {padTwo(breakdown.minutes)}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Minit
                </div>
              </div>
              <div className="px-3 py-4 text-center sm:px-4 sm:py-5">
                <div className="font-mono-tabular text-3xl font-semibold tracking-tight text-teal-600 dark:text-teal-400 sm:text-4xl">
                  {padTwo(breakdown.seconds)}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Saat
                </div>
              </div>
            </div>

            {/* Clean Progress Bar & Stats */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="tabular-nums">
                  {summary.completedCount} / {summary.totalPapers} kertas selesai
                </span>
                <span className="tabular-nums font-medium text-slate-900 dark:text-slate-200">
                  {summary.remainingExamDays} hari peperiksaan berbaki · {summary.progressPercent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={summary.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="SPM 2026 exam completion progress"
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              >
                <div
                  className="h-full rounded-full bg-teal-600 dark:bg-teal-400 transition-transform duration-300 origin-left"
                  style={{ width: `${summary.progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
