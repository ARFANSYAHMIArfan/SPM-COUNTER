import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Pin } from 'lucide-react';
import {
  SPM_EXAM_DAYS,
  SPM_SUBJECTS,
  type SpmPaper,
  type SubjectId,
} from '../data/spmSchedule';
import {
  filterExamDays,
  getPaperStatus,
  splitDurationMs,
  type ScheduleFilter,
} from '../utils/spmCountdown';

interface ExamScheduleGridProps {
  nowMs: number;
  pinnedPaperId: string | null;
  nextAutoPaperId: string | null;
  onPinPaper: (paperId: string) => void;
  onSelectSubjectNotes: (subjectId: SubjectId) => void;
}

function formatShortCountdown(paper: SpmPaper, nowMs: number): string {
  const status = getPaperStatus(paper, nowMs);
  if (status === 'completed') {
    return 'Selesai';
  }
  if (status === 'in-progress') {
    const rem = splitDurationMs(Date.parse(paper.endIso) - nowMs);
    return `${rem.hours}j ${rem.minutes}m lagi tamat`;
  }
  const rem = splitDurationMs(Date.parse(paper.startIso) - nowMs);
  if (rem.days > 0) {
    return `${rem.days}h ${rem.hours}j lagi`;
  }
  return `${rem.hours}j ${rem.minutes}m lagi`;
}

export const ExamScheduleGrid: React.FC<ExamScheduleGridProps> = ({
  nowMs,
  pinnedPaperId,
  nextAutoPaperId,
  onPinPaper,
  onSelectSubjectNotes,
}) => {
  const [statusFilter, setStatusFilter] = useState<ScheduleFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');

  const filteredDays = useMemo(
    () => filterExamDays(SPM_EXAM_DAYS, nowMs, statusFilter, subjectFilter),
    [nowMs, statusFilter, subjectFilter]
  );

  return (
    <section
      id="schedule"
      aria-labelledby="schedule-heading"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 md:flex-row md:items-end md:justify-between">
        <div>
          <h2
            id="schedule-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white"
          >
            Jadual SPM 2026 Saya
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Click any paper to pin it to the main countdown, or open its revision notes directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status segmented control */}
          <div
            role="group"
            aria-label="Filter papers by status"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#0F1824]"
          >
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'upcoming', label: 'Akan Datang' },
                { id: 'completed', label: 'Selesai' },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs dark:bg-teal-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Subject filter dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="subject-filter" className="sr-only">
              Filter by subject
            </label>
            <select
              id="subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#0F1824] dark:text-slate-100"
            >
              <option value="all">All 9 Subjects</option>
              {SPM_SUBJECTS.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.name} ({subj.codePrefix})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredDays.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0F1824]">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No exam papers match the selected filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setSubjectFilter('all');
            }}
            className="mt-3 inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Show All 19 Papers
          </button>
        </div>
      ) : (
        <div className="mt-6 grid items-stretch gap-5 lg:grid-cols-2">
          {filteredDays.map((day) => (
            <article
              key={day.isoDate}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F1824]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5">
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  {day.dateLabel}
                </h3>
                <span className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                  {day.restDaysBefore > 0 && (
                    <span className="mr-2 text-slate-500 dark:text-slate-400">
                      {day.restDaysBefore} hari rehat ·
                    </span>
                  )}
                  {day.papers.length} kertas
                </span>
              </div>

              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {day.papers.map((paper) => {
                  const status = getPaperStatus(paper, nowMs);
                  const isActiveTarget =
                    pinnedPaperId === paper.id ||
                    (!pinnedPaperId && nextAutoPaperId === paper.id);

                  return (
                    <li
                      key={paper.id}
                      className={`px-4 py-3.5 transition-colors sm:px-5 ${
                        isActiveTarget
                          ? 'bg-teal-50/70 dark:bg-teal-950/25'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/35'
                      }`}
                    >
                      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                            <span className="tabular-nums font-medium text-teal-700 dark:text-teal-400 whitespace-nowrap">
                              {paper.timeLabel}
                            </span>
                            <span className="font-mono-tabular text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              <span aria-hidden="true" className="mr-2 text-slate-400">·</span>
                              {paper.code}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                                status === 'completed'
                                  ? 'text-slate-500 dark:text-slate-400'
                                  : status === 'in-progress'
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-emerald-700 dark:text-emerald-400'
                              }`}
                            >
                              <span aria-hidden="true" className="mr-1 text-slate-400">·</span>
                              {status === 'completed' ? (
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span className="tabular-nums">
                                {formatShortCountdown(paper, nowMs)}
                              </span>
                            </span>
                          </div>

                          <p
                            className={`mt-1 text-sm font-semibold ${
                              status === 'completed'
                                ? 'text-slate-500 dark:text-slate-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {paper.title}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onPinPaper(paper.id)}
                            aria-label={`Pin ${paper.title} to countdown`}
                            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                              isActiveTarget
                                ? 'border-teal-500/40 bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                                : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isActiveTarget ? 'Pinned' : 'Countdown'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectSubjectNotes(paper.subjectId)}
                            aria-label={`Open revision notes for ${paper.title}`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
                          >
                            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Notes</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
