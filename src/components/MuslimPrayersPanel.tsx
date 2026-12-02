import React, { useEffect, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { DHIKR_PRESETS, STUDENT_PRAYERS } from '../data/studentPrayers';

const RECITED_STORAGE_KEY = 'adam_spm2026_recited_prayers';

export const MuslimPrayersPanel: React.FC = () => {
  const [selectedPrayerId, setSelectedPrayerId] = useState<string>(STUDENT_PRAYERS[0].id);
  const [recitedIds, setRecitedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECITED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [dhikrIndex, setDhikrIndex] = useState(0);
  const [dhikrCount, setDhikrCount] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(RECITED_STORAGE_KEY, JSON.stringify(recitedIds));
    } catch {
      // Ignore storage errors
    }
  }, [recitedIds]);

  const activePrayer =
    STUDENT_PRAYERS.find((p) => p.id === selectedPrayerId) ?? STUDENT_PRAYERS[0];
  const isRecited = recitedIds.includes(activePrayer.id);
  const activeDhikr = DHIKR_PRESETS[dhikrIndex];

  const toggleRecited = (id: string) => {
    setRecitedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="prayers"
      aria-labelledby="prayers-heading"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
    >
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="prayers-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white"
          >
            Doa &amp; Ketenangan Pelajar Muslim
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Usaha, doa, dan tawakal — prayers before revision, entering the hall, and during tough papers.
          </p>
        </div>
        <p className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
          {recitedIds.length} / {STUDENT_PRAYERS.length} doa recited today
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Prayer Reader */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1824] sm:p-6 lg:col-span-8">
          <div>
            {/* Prayer Tabs */}
            <div
              role="tablist"
              aria-label="Muslim student prayers"
              className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-4 dark:border-slate-800"
            >
              {STUDENT_PRAYERS.map((prayer) => {
                const active = prayer.id === activePrayer.id;
                return (
                  <button
                    key={prayer.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedPrayerId(prayer.id)}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {prayer.momentLabel}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-teal-700 dark:text-teal-400">
                  {activePrayer.title}
                </span>
                <span>{activePrayer.source}</span>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="font-arabic mt-5 text-right text-2xl leading-[2.2] text-slate-950 dark:text-slate-50 sm:text-3xl sm:leading-[2.2]"
              >
                {activePrayer.arabic}
              </p>

              <p className="mt-5 text-sm font-semibold italic text-teal-700 dark:text-teal-300">
                {activePrayer.rumi}
              </p>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
                <p>{activePrayer.meaningMs}</p>
                <p className="text-slate-500 dark:text-slate-400">{activePrayer.meaningEn}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Bismillah · Niatkan belajar kerana Allah Ta&apos;ala
            </span>
            <button
              type="button"
              onClick={() => toggleRecited(activePrayer.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isRecited
                  ? 'border-emerald-600/30 bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{isRecited ? 'Recited (Alhamdulillah)' : 'Mark as Recited'}</span>
            </button>
          </div>
        </div>

        {/* Right: Quiet Dhikr / Tasbih Counter */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1824] sm:p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Zikir Penenang Hati
              </h3>
              <button
                type="button"
                onClick={() => setDhikrCount(0)}
                aria-label="Reset dhikr counter"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {DHIKR_PRESETS.map((preset, idx) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setDhikrIndex(idx);
                    setDhikrCount(0);
                  }}
                  className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    idx === dhikrIndex
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <p
              dir="rtl"
              lang="ar"
              className="font-arabic mt-6 text-center text-2xl leading-relaxed text-slate-900 dark:text-slate-100"
            >
              {activeDhikr.arabic}
            </p>
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-baseline justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Target {activeDhikr.target}x</span>
              <span className="font-mono-tabular text-sm font-semibold text-teal-700 dark:text-teal-400">
                {dhikrCount} / {activeDhikr.target}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDhikrCount((c) => c + 1)}
              className="flex min-h-[52px] w-full items-center justify-center rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-500 active:scale-[0.99] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              Tap to Count Zikir ({dhikrCount})
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
