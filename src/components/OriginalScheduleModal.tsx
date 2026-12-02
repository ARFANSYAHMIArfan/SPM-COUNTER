import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { STUDENT_PROFILE } from '../data/spmSchedule';

interface OriginalScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OriginalScheduleModal: React.FC<OriginalScheduleModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="original-schedule-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0F1824]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="original-schedule-title"
              className="font-display text-lg font-bold text-slate-950 dark:text-white"
            >
              Original SPM 2026 Timetable · {STUDENT_PROFILE.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {STUDENT_PROFILE.sourceAttribution}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close original timetable"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-auto bg-slate-900 p-3 sm:p-5">
          <img
            src="/assets/aistudio/image_25f74ee3.png"
            alt="Jadual SPM 2026 Saya for Adam Rayyan 5 Theta"
            referrerPolicy="no-referrer"
            className="mx-auto h-auto w-full rounded-lg border border-slate-800 object-contain"
          />
        </div>
      </div>
    </div>
  );
};
