import React, { useEffect, useMemo, useState } from 'react';
import { Pin, Plus, Search, Trash2 } from 'lucide-react';
import { SPM_SUBJECTS, type SubjectId } from '../data/spmSchedule';

export type ConfidenceLevel = 'needs-review' | 'in-progress' | 'confident';

export interface StudyNote {
  id: string;
  subjectId: SubjectId;
  title: string;
  content: string;
  confidence: ConfidenceLevel;
  pinned: boolean;
  updatedAt: string;
}

const NOTES_STORAGE_KEY = 'adam_spm2026_study_notes_v1';
const SCRATCHPAD_STORAGE_KEY = 'adam_spm2026_scratchpads_v1';

const DEFAULT_STARTER_NOTES: StudyNote[] = [
  {
    id: 'starter-fiz-1',
    subjectId: 'fiz',
    title: 'Formula Penting Kertas 1 & 2 (Placeholder)',
    content:
      'v = u + at, s = ut + 1/2 at², F = ma, P = F/A, n = sin i / sin r. Tambah nota bab gelombang & aruhan elektromagnet di sini.',
    confidence: 'in-progress',
    pinned: true,
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'starter-bio-1',
    subjectId: 'bio',
    title: 'Checklist Esei Biologi Kertas 2 (Placeholder)',
    content:
      'Sentiasa tulis jawapan ikut struktur: Fakta + Huraian + Contoh. Ulang kaji perbezaan mitosis vs meiosis dan pengawalaturan aras glukosa darah.',
    confidence: 'needs-review',
    pinned: false,
    updatedAt: '2026-12-01T10:05:00.000Z',
  },
];

const CONFIDENCE_LABELS: Record<ConfidenceLevel, { label: string; className: string }> = {
  'needs-review': {
    label: 'Perlu Ulang Kaji',
    className: 'text-amber-700 dark:text-amber-400',
  },
  'in-progress': {
    label: 'Sedang Kuasai',
    className: 'text-teal-700 dark:text-teal-400',
  },
  confident: {
    label: 'Sedia',
    className: 'text-emerald-700 dark:text-emerald-400',
  },
};

interface StudyNotesWorkspaceProps {
  activeSubjectId: SubjectId;
  onSelectSubject: (subjectId: SubjectId) => void;
}

export const StudyNotesWorkspace: React.FC<StudyNotesWorkspaceProps> = ({
  activeSubjectId,
  onSelectSubject,
}) => {
  const [notes, setNotes] = useState<StudyNote[]>(() => {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as StudyNote[];
      }
    } catch {
      // Fallback to starter notes
    }
    return DEFAULT_STARTER_NOTES;
  });

  const [scratchpads, setScratchpads] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(SCRATCHPAD_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteConfidence, setNoteConfidence] = useState<ConfidenceLevel>('in-progress');
  const [formError, setFormError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore quota issues
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(SCRATCHPAD_STORAGE_KEY, JSON.stringify(scratchpads));
    } catch {
      // Ignore quota issues
    }
  }, [scratchpads]);

  const activeSubject =
    SPM_SUBJECTS.find((s) => s.id === activeSubjectId) ?? SPM_SUBJECTS[0];

  const subjectNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (note.subjectId !== activeSubjectId) return false;
        if (!query) return true;
        return (
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, activeSubjectId, searchQuery]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = noteTitle.trim();
    const trimmedContent = noteContent.trim();

    if (!trimmedTitle || !trimmedContent) {
      setFormError('Please enter both a note title and study content before saving.');
      return;
    }

    const newNote: StudyNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      subjectId: activeSubjectId,
      title: trimmedTitle,
      content: trimmedContent,
      confidence: noteConfidence,
      pinned: false,
      updatedAt: new Date().toISOString(),
    };

    setNotes((prev) => [newNote, ...prev]);
    setNoteTitle('');
    setNoteContent('');
    setFormError(null);
  };

  const handleUsePrompt = (promptText: string) => {
    setNoteTitle(promptText);
    setFormError(null);
  };

  const handleTogglePin = (id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  };

  const handleChangeConfidence = (id: string, confidence: ConfidenceLevel) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, confidence, updatedAt: new Date().toISOString() } : n
      )
    );
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const scratchpadValue = scratchpads[activeSubjectId] ?? '';

  return (
    <section
      id="notes"
      aria-labelledby="notes-heading"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="notes-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white"
          >
            Ruang Nota &amp; Ulang Kaji
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Dedicated note pads and formula placeholders for each of Adam Rayyan&apos;s 9 SPM subjects.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="notes-search" className="sr-only">
            Search notes in {activeSubject.name}
          </label>
          <input
            id="notes-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeSubject.shortName} notes...`}
            className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#0F1824] dark:text-slate-100"
          />
        </div>
      </div>

      {/* Subject Tabs */}
      <div
        role="tablist"
        aria-label="SPM Subjects"
        className="mt-5 flex flex-wrap gap-1.5"
      >
        {SPM_SUBJECTS.map((subject) => {
          const active = subject.id === activeSubjectId;
          const count = notes.filter((n) => n.subjectId === subject.id).length;
          return (
            <button
              key={subject.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectSubject(subject.id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0F1824] dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {subject.name}
              {count > 0 && (
                <span className="ml-1.5 tabular-nums opacity-80">({count})</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Quick Scratchpad + New Note Form */}
        <div className="space-y-6 lg:col-span-5">
          {/* Quick Scratchpad Placeholder */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1824]">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="subject-scratchpad"
                className="font-display text-base font-bold text-slate-950 dark:text-white"
              >
                {activeSubject.name} · Quick Scratchpad
              </label>
              <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                {activeSubject.codePrefix}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Auto-saved locally as you type for last-minute formulas or key points.
            </p>
            <textarea
              id="subject-scratchpad"
              rows={4}
              value={scratchpadValue}
              onChange={(e) =>
                setScratchpads((prev) => ({
                  ...prev,
                  [activeSubjectId]: e.target.value,
                }))
              }
              placeholder={activeSubject.notePlaceholder}
              className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100 dark:focus:bg-[#0B121B]"
            />
          </div>

          {/* Add Structured Revision Note */}
          <form
            onSubmit={handleAddNote}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1824]"
          >
            <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
              Add {activeSubject.shortName} Study Note
            </h3>

            {/* Starter Topic Prompts */}
            <div className="mt-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Suggested topic placeholders (click to fill title):
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeSubject.starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleUsePrompt(prompt)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    + {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="note-title-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Topic / Heading
                </label>
                <input
                  id="note-title-input"
                  type="text"
                  value={noteTitle}
                  onChange={(e) => {
                    setNoteTitle(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={`e.g. ${activeSubject.starterPrompts[0]}`}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="note-content-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Key Notes / Formulas / Mistakes to Avoid
                </label>
                <textarea
                  id="note-content-input"
                  rows={4}
                  value={noteContent}
                  onChange={(e) => {
                    setNoteContent(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={activeSubject.notePlaceholder}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="note-confidence-select"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Mastery Level
                </label>
                <select
                  id="note-confidence-select"
                  value={noteConfidence}
                  onChange={(e) => setNoteConfidence(e.target.value as ConfidenceLevel)}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                >
                  <option value="needs-review">Perlu Ulang Kaji (Needs Review)</option>
                  <option value="in-progress">Sedang Kuasai (In Progress)</option>
                  <option value="confident">Sedia (Confident)</option>
                </select>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Save Note</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Saved Notes List */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F1824]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Saved Notes · {activeSubject.name}
              </h3>
              <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {subjectNotes.length} {subjectNotes.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            {subjectNotes.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No saved notes for {activeSubject.name} yet.
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Pick a topic placeholder on the left or write your own revision note to store it here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {subjectNotes.map((note) => {
                  const conf = CONFIDENCE_LABELS[note.confidence];
                  return (
                    <li key={note.id} className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className={`font-semibold ${conf.className}`}>
                              {conf.label}
                            </span>
                            {note.pinned && (
                              <>
                                <span aria-hidden="true" className="text-slate-400">
                                  ·
                                </span>
                                <span className="font-medium text-slate-600 dark:text-slate-300">
                                  Pinned
                                </span>
                              </>
                            )}
                          </div>
                          <h4 className="mt-1 text-base font-bold text-slate-950 dark:text-white">
                            {note.title}
                          </h4>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTogglePin(note.id)}
                            aria-label={`${note.pinned ? 'Unpin' : 'Pin'} note '${note.title}'`}
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                              note.pinned
                                ? 'border-teal-500/40 bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                                : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Pin className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteNote(note.id)}
                            aria-label={`Delete note '${note.title}'`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-800 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {note.content}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          Updated{' '}
                          {new Date(note.updatedAt).toLocaleDateString('en-MY', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <div className="flex items-center gap-1">
                          <label htmlFor={`conf-${note.id}`} className="sr-only">
                            Change mastery level for {note.title}
                          </label>
                          <select
                            id={`conf-${note.id}`}
                            value={note.confidence}
                            onChange={(e) =>
                              handleChangeConfidence(note.id, e.target.value as ConfidenceLevel)
                            }
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            <option value="needs-review">Perlu Ulang Kaji</option>
                            <option value="in-progress">Sedang Kuasai</option>
                            <option value="confident">Sedia</option>
                          </select>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
