import { useEffect, useMemo, useState } from 'react';
import { CountdownHero } from './components/CountdownHero';
import { ExamScheduleGrid } from './components/ExamScheduleGrid';
import { GoogleTasksPanel } from './components/GoogleTasksPanel';
import { MuslimPrayersPanel } from './components/MuslimPrayersPanel';
import { OriginalScheduleModal } from './components/OriginalScheduleModal';
import { StudyNotesWorkspace } from './components/StudyNotesWorkspace';
import { TopBar } from './components/TopBar';
import { STUDENT_PROFILE, type SubjectId } from './data/spmSchedule';
import { getCountdownSummary } from './utils/spmCountdown';

const THEME_STORAGE_KEY = 'adam_spm2026_theme';

export default function App() {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [pinnedPaperId, setPinnedPaperId] = useState<string | null>(null);
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>('bio');
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // Ignore storage failure
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failure
    }
  }, [theme]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const countdownSummary = useMemo(
    () => getCountdownSummary(nowMs, pinnedPaperId),
    [nowMs, pinnedPaperId]
  );

  // Determine the auto-selected next paper for schedule highlighting
  const autoSummary = useMemo(() => getCountdownSummary(nowMs, null), [nowMs]);

  useEffect(() => {
    if (autoSummary.targetPaper && !pinnedPaperId) {
      setActiveSubjectId(autoSummary.targetPaper.subjectId);
    }
  }, [autoSummary.targetPaper?.id, pinnedPaperId]);

  const handlePinPaper = (paperId: string) => {
    setPinnedPaperId((prev) => (prev === paperId ? null : paperId));
    document.getElementById('countdown')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToSubjectNotes = (subjectId: SubjectId) => {
    setActiveSubjectId(subjectId);
    document.getElementById('notes')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B121B] dark:text-slate-100">
      <TopBar onOpenOriginalSchedule={() => setIsScheduleModalOpen(true)} />

      <main>
        <CountdownHero
          summary={countdownSummary}
          pinnedPaperId={pinnedPaperId}
          onClearPin={() => setPinnedPaperId(null)}
          onJumpToSubjectNotes={handleJumpToSubjectNotes}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        />

        <ExamScheduleGrid
          nowMs={nowMs}
          pinnedPaperId={pinnedPaperId}
          nextAutoPaperId={autoSummary.targetPaper?.id ?? null}
          onPinPaper={handlePinPaper}
          onSelectSubjectNotes={handleJumpToSubjectNotes}
        />

        <MuslimPrayersPanel />

        <StudyNotesWorkspace
          activeSubjectId={activeSubjectId}
          onSelectSubject={setActiveSubjectId}
        />

        <GoogleTasksPanel />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-[#0F1824]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            {STUDENT_PROFILE.name} ({STUDENT_PROFILE.classroom}) ·{' '}
            {STUDENT_PROFILE.sourceAttribution}
          </p>
          <button
            type="button"
            onClick={() => setIsScheduleModalOpen(true)}
            className="text-left font-medium text-teal-700 hover:underline dark:text-teal-400 sm:text-right"
          >
            View Original Schedule Image
          </button>
        </div>
      </footer>

      <OriginalScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
      />
    </div>
  );
}
