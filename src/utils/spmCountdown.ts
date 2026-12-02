import {
  ALL_SPM_PAPERS,
  SPM_EXAM_DAYS,
  type SpmExamDay,
  type SpmPaper,
  type SubjectId,
} from '../data/spmSchedule';

export type PaperStatus = 'completed' | 'in-progress' | 'upcoming';
export type ScheduleFilter = 'all' | 'upcoming' | 'completed';

export interface CountdownBreakdown {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface CountdownSummary {
  targetPaper: SpmPaper | null;
  targetStatus: 'upcoming' | 'in-progress' | 'all-completed';
  breakdown: CountdownBreakdown;
  completedCount: number;
  upcomingCount: number;
  inProgressCount: number;
  totalPapers: number;
  remainingExamDays: number;
  totalExamDays: number;
  progressPercent: number;
}

export function getPaperStatus(paper: SpmPaper, nowMs: number): PaperStatus {
  const startMs = Date.parse(paper.startIso);
  const endMs = Date.parse(paper.endIso);

  if (nowMs >= endMs) {
    return 'completed';
  }
  if (nowMs >= startMs && nowMs < endMs) {
    return 'in-progress';
  }
  return 'upcoming';
}

export function splitDurationMs(diffMs: number): CountdownBreakdown {
  const clamped = Math.max(0, diffMs);
  const totalSeconds = Math.floor(clamped / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: clamped,
    days,
    hours,
    minutes,
    seconds,
  };
}

export function getCountdownSummary(
  nowMs: number,
  pinnedPaperId?: string | null,
  papers: SpmPaper[] = ALL_SPM_PAPERS,
  days: SpmExamDay[] = SPM_EXAM_DAYS
): CountdownSummary {
  let completedCount = 0;
  let upcomingCount = 0;
  let inProgressCount = 0;
  let nextAutoPaper: SpmPaper | null = null;
  let activeAutoPaper: SpmPaper | null = null;

  for (const paper of papers) {
    const status = getPaperStatus(paper, nowMs);
    if (status === 'completed') {
      completedCount += 1;
    } else if (status === 'in-progress') {
      inProgressCount += 1;
      if (!activeAutoPaper) {
        activeAutoPaper = paper;
      }
    } else {
      upcomingCount += 1;
      if (!nextAutoPaper) {
        nextAutoPaper = paper;
      }
    }
  }

  const pinnedPaper = pinnedPaperId
    ? papers.find((p) => p.id === pinnedPaperId) ?? null
    : null;

  const targetPaper = pinnedPaper ?? activeAutoPaper ?? nextAutoPaper;

  let targetStatus: CountdownSummary['targetStatus'] = 'all-completed';
  let breakdown: CountdownBreakdown = {
    totalMs: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  };

  if (targetPaper) {
    const status = getPaperStatus(targetPaper, nowMs);
    if (status === 'in-progress') {
      targetStatus = 'in-progress';
      breakdown = splitDurationMs(Date.parse(targetPaper.endIso) - nowMs);
    } else if (status === 'upcoming') {
      targetStatus = 'upcoming';
      breakdown = splitDurationMs(Date.parse(targetPaper.startIso) - nowMs);
    } else {
      // Pinned paper is already completed
      targetStatus = 'all-completed';
      breakdown = splitDurationMs(0);
    }
  }

  const remainingExamDays = days.filter((day) =>
    day.papers.some((paper) => getPaperStatus(paper, nowMs) !== 'completed')
  ).length;

  const totalPapers = papers.length;
  const progressPercent =
    totalPapers > 0 ? Math.round((completedCount / totalPapers) * 100) : 0;

  return {
    targetPaper,
    targetStatus,
    breakdown,
    completedCount,
    upcomingCount,
    inProgressCount,
    totalPapers,
    remainingExamDays,
    totalExamDays: days.length,
    progressPercent,
  };
}

export function filterExamDays(
  days: SpmExamDay[],
  nowMs: number,
  statusFilter: ScheduleFilter,
  subjectFilter: SubjectId | 'all'
): SpmExamDay[] {
  return days
    .map((day) => {
      const filteredPapers = day.papers.filter((paper) => {
        if (subjectFilter !== 'all' && paper.subjectId !== subjectFilter) {
          return false;
        }
        if (statusFilter === 'all') {
          return true;
        }
        const status = getPaperStatus(paper, nowMs);
        if (statusFilter === 'upcoming') {
          return status === 'upcoming' || status === 'in-progress';
        }
        return status === 'completed';
      });

      return {
        ...day,
        papers: filteredPapers,
      };
    })
    .filter((day) => day.papers.length > 0);
}

export function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}
