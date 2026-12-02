import React, { useCallback, useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  CheckSquare,
  Edit3,
  FolderPlus,
  LogOut,
  Plus,
  RefreshCw,
  Square,
  Trash2,
} from 'lucide-react';
import { SPM_EXAM_DAYS } from '../data/spmSchedule';
import {
  clearCachedToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/firebaseAuth';
import {
  createTask,
  createTaskList,
  deleteTask,
  fetchTaskLists,
  fetchTasks,
  updateTask,
  type GoogleTaskItem,
  type GoogleTaskList,
} from '../lib/googleTasksApi';
import {
  ConfirmTaskActionModal,
  type PendingTaskConfirmation,
} from './ConfirmTaskActionModal';

interface LocalStudyTask {
  id: string;
  title: string;
  notes?: string;
  dueDate?: string;
  completed: boolean;
}

const LOCAL_TASKS_KEY = 'adam_spm2026_local_tasks_v1';

const DEFAULT_LOCAL_TASKS: LocalStudyTask[] = [
  {
    id: 'local-1',
    title: 'Biologi Kertas 2: Ulang kaji tajuk genetik & ekosistem',
    dueDate: '2026-12-02',
    completed: false,
  },
  {
    id: 'local-2',
    title: 'Fizik: Hafal rumus daya, tekanan & gelombang',
    dueDate: '2026-12-03',
    completed: false,
  },
  {
    id: 'local-3',
    title: 'Kimia: Latihan pengiraan mol & termokimia',
    dueDate: '2026-12-15',
    completed: false,
  },
];

export const GoogleTasksPanel: React.FC = () => {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Google Tasks state
  const [taskLists, setTaskLists] = useState<GoogleTaskList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string>('');
  const [tasks, setTasks] = useState<GoogleTaskItem[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Create task form
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskNotes, setNewTaskNotes] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newListName, setNewListName] = useState('');
  const [showNewListInput, setShowNewListInput] = useState(false);

  // Editing Google task
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Mandatory confirmation modal for Google Tasks mutations
  const [pendingConfirmation, setPendingConfirmation] =
    useState<PendingTaskConfirmation | null>(null);
  const [isConfirmingAction, setIsConfirmingAction] = useState(false);

  // Local study checklist (available before signing in with Google)
  const [localTasks, setLocalTasks] = useState<LocalStudyTask[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_TASKS_KEY);
      return raw ? (JSON.parse(raw) as LocalStudyTask[]) : DEFAULT_LOCAL_TASKS;
    } catch {
      return DEFAULT_LOCAL_TASKS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(localTasks));
    } catch {
      // Ignore storage error
    }
  }, [localTasks]);

  const loadTasksForList = useCallback(async (listId: string) => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingTasks(true);
    setApiError(null);
    try {
      const items = await fetchTasks(token, listId);
      setTasks(items);
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        clearCachedToken();
        setNeedsAuth(true);
      }
      setApiError(
        err instanceof Error ? err.message : 'Unable to load Google Tasks.'
      );
    } finally {
      setIsLoadingTasks(false);
    }
  }, []);

  const loadInitialWorkspace = useCallback(async () => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingTasks(true);
    setApiError(null);
    try {
      const lists = await fetchTaskLists(token);
      setTaskLists(lists);
      if (lists.length > 0) {
        const spmList = lists.find((l) => l.title.toLowerCase().includes('spm'));
        const targetList = spmList ?? lists[0];
        setSelectedListId(targetList.id);
        const items = await fetchTasks(token, targetList.id);
        setTasks(items);
      } else {
        setSelectedListId('');
        setTasks([]);
      }
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        clearCachedToken();
        setNeedsAuth(true);
      }
      setApiError(
        err instanceof Error ? err.message : 'Unable to connect to Google Tasks.'
      );
    } finally {
      setIsLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
        loadInitialWorkspace();
      },
      (maybeUser) => {
        setUser(maybeUser);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, [loadInitialWorkspace]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setApiError(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setNeedsAuth(false);
      await loadInitialWorkspace();
    } catch (err: unknown) {
      setApiError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setTaskLists([]);
    setTasks([]);
    setSelectedListId('');
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) {
      setApiError('Please enter a study task title.');
      return;
    }

    if (needsAuth) {
      setLocalTasks((prev) => [
        {
          id: `local-${Date.now()}`,
          title: trimmed,
          notes: newTaskNotes.trim() || undefined,
          dueDate: newTaskDueDate || undefined,
          completed: false,
        },
        ...prev,
      ]);
      setNewTaskTitle('');
      setNewTaskNotes('');
      setNewTaskDueDate('');
      setApiError(null);
      return;
    }

    const token = await getAccessToken();
    if (!token || !selectedListId) {
      setNeedsAuth(true);
      return;
    }

    setApiError(null);
    try {
      await createTask(token, selectedListId, {
        title: trimmed,
        notes: newTaskNotes.trim() || undefined,
        dueIsoDate: newTaskDueDate || undefined,
      });
      setNewTaskTitle('');
      setNewTaskNotes('');
      setNewTaskDueDate('');
      await loadTasksForList(selectedListId);
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Failed to create Google Task.');
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newListName.trim();
    if (!title) return;
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    try {
      const created = await createTaskList(token, title);
      setTaskLists((prev) => [...prev, created]);
      setSelectedListId(created.id);
      setTasks([]);
      setNewListName('');
      setShowNewListInput(false);
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Failed to create task list.');
    }
  };

  const requestToggleGoogleTask = (task: GoogleTaskItem) => {
    const nextStatus = task.status === 'completed' ? 'needsAction' : 'completed';
    const actionLabel =
      nextStatus === 'completed' ? 'Mark Task as Completed' : 'Reopen Task';

    setPendingConfirmation({
      actionType: 'toggle',
      title: `${actionLabel}?`,
      description: `This will update "${task.title}" in your Google Tasks list.`,
      confirmLabel: nextStatus === 'completed' ? 'Mark Completed' : 'Reopen Task',
      onConfirm: async () => {
        const token = await getAccessToken();
        if (!token || !selectedListId) {
          setNeedsAuth(true);
          setPendingConfirmation(null);
          return;
        }
        setIsConfirmingAction(true);
        try {
          await updateTask(token, selectedListId, task.id, { status: nextStatus });
          await loadTasksForList(selectedListId);
          setPendingConfirmation(null);
        } catch (err: unknown) {
          setApiError(err instanceof Error ? err.message : 'Failed to update task.');
          setPendingConfirmation(null);
        } finally {
          setIsConfirmingAction(false);
        }
      },
    });
  };

  const requestSaveEditedGoogleTask = (task: GoogleTaskItem) => {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    setPendingConfirmation({
      actionType: 'update',
      title: 'Update Google Task?',
      description: `Save changes to "${task.title}" (new title: "${trimmed}") in your Google Tasks account?`,
      confirmLabel: 'Save Changes',
      onConfirm: async () => {
        const token = await getAccessToken();
        if (!token || !selectedListId) {
          setNeedsAuth(true);
          setPendingConfirmation(null);
          return;
        }
        setIsConfirmingAction(true);
        try {
          await updateTask(token, selectedListId, task.id, {
            title: trimmed,
            notes: editNotes.trim(),
          });
          setEditingTaskId(null);
          await loadTasksForList(selectedListId);
          setPendingConfirmation(null);
        } catch (err: unknown) {
          setApiError(err instanceof Error ? err.message : 'Failed to update task.');
          setPendingConfirmation(null);
        } finally {
          setIsConfirmingAction(false);
        }
      },
    });
  };

  const requestDeleteGoogleTask = (task: GoogleTaskItem) => {
    setPendingConfirmation({
      actionType: 'delete',
      title: 'Delete Google Task?',
      description: `Are you sure you want to permanently delete "${task.title}" from your Google Tasks? This action cannot be undone.`,
      confirmLabel: 'Delete Task',
      isDestructive: true,
      onConfirm: async () => {
        const token = await getAccessToken();
        if (!token || !selectedListId) {
          setNeedsAuth(true);
          setPendingConfirmation(null);
          return;
        }
        setIsConfirmingAction(true);
        try {
          await deleteTask(token, selectedListId, task.id);
          await loadTasksForList(selectedListId);
          setPendingConfirmation(null);
        } catch (err: unknown) {
          setApiError(err instanceof Error ? err.message : 'Failed to delete task.');
          setPendingConfirmation(null);
        } finally {
          setIsConfirmingAction(false);
        }
      },
    });
  };

  const toggleLocalTask = (id: string) => {
    setLocalTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteLocalTask = (id: string) => {
    setLocalTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <section
      id="tasks"
      aria-labelledby="tasks-heading"
      className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
        <div>
          <h2
            id="tasks-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white"
          >
            Google Tasks · Study Planner
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {needsAuth
              ? 'Sign in with Google to sync your revision tasks directly with Google Tasks.'
              : `Connected as ${user?.email ?? 'Google Account'} · Synced live with Google Tasks.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {needsAuth ? (
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
                </span>
              </div>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => selectedListId && loadTasksForList(selectedListId)}
                disabled={isLoadingTasks}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F1824] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isLoadingTasks ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F1824] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Disconnect</span>
              </button>
            </>
          )}
        </div>
      </div>

      {apiError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {apiError}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Add Study Task Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleCreateTask}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1824]"
          >
            <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
              {needsAuth ? 'Add Local Study Task' : 'Add to Google Tasks'}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {needsAuth
                ? 'Saved locally in your browser until you sign in with Google.'
                : 'Creates a task in your selected Google Tasks list.'}
            </p>

            {!needsAuth && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="task-list-select"
                    className="text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Google Task List
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewListInput((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                  >
                    <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>New List</span>
                  </button>
                </div>

                <select
                  id="task-list-select"
                  value={selectedListId}
                  onChange={(e) => {
                    setSelectedListId(e.target.value);
                    loadTasksForList(e.target.value);
                  }}
                  className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                >
                  {taskLists.map((list) => (
                    <option key={list.id} value={list.id}>
                      {list.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="task-title-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Task Title
                </label>
                <input
                  id="task-title-input"
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Finish Fizik Paper 2 Trial Set"
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="task-due-select"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Target Exam Date (Optional)
                </label>
                <select
                  id="task-due-select"
                  value={newTaskDueDate}
                  onChange={(e) => setNewTaskDueDate(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                >
                  <option value="">No specific exam date</option>
                  {SPM_EXAM_DAYS.map((day) => (
                    <option key={day.isoDate} value={day.isoDate}>
                      {day.dateLabel} ({day.papers.map((p) => p.code).join(', ')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-notes-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Notes (Optional)
                </label>
                <textarea
                  id="task-notes-input"
                  rows={2}
                  value={newTaskNotes}
                  onChange={(e) => setNewTaskNotes(e.target.value)}
                  placeholder="Chapters, pages, or past year paper set..."
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{needsAuth ? 'Add Study Task' : 'Create Google Task'}</span>
              </button>
            </div>
          </form>

          {!needsAuth && showNewListInput && (
            <form
              onSubmit={handleCreateList}
              className="mt-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1824]"
            >
              <label
                htmlFor="new-list-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                New Google Task List Name
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="new-list-name"
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="SPM 2026 Revision"
                  className="min-h-[40px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950"
                >
                  Create
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right: Tasks List */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F1824]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                {needsAuth
                  ? 'Local Study Checklist'
                  : taskLists.find((l) => l.id === selectedListId)?.title ?? 'Google Tasks'}
              </h3>
              <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {needsAuth
                  ? `${localTasks.filter((t) => !t.completed).length} remaining`
                  : `${tasks.filter((t) => t.status === 'needsAction').length} remaining`}
              </span>
            </div>

            {needsAuth ? (
              localTasks.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Your local study checklist is empty.
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Add a revision task on the left or sign in with Google to load your Google Tasks.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {localTasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-start justify-between gap-3 px-5 py-4"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => toggleLocalTask(task.id)}
                          aria-label={
                            task.completed
                              ? `Mark '${task.title}' as incomplete`
                              : `Mark '${task.title}' as completed`
                          }
                          className="mt-0.5 text-teal-600 dark:text-teal-400"
                        >
                          {task.completed ? (
                            <CheckSquare className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <Square className="h-5 w-5" aria-hidden="true" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              task.completed
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </p>
                          {(task.dueDate || task.notes) && (
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                              {task.dueDate && (
                                <span className="tabular-nums">Target: {task.dueDate}</span>
                              )}
                              {task.dueDate && task.notes && <span aria-hidden="true">·</span>}
                              {task.notes && <span>{task.notes}</span>}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteLocalTask(task.id)}
                        aria-label={`Delete task '${task.title}'`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-800 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )
            ) : isLoadingTasks ? (
              <div className="space-y-3 p-5" aria-busy="true">
                {[1, 2, 3].map((row) => (
                  <div
                    key={row}
                    className="h-12 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No tasks in this Google Tasks list yet.
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Create your first SPM study task on the left to sync it with Google Tasks.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {tasks.map((task) => {
                  const isCompleted = task.status === 'completed';
                  const isEditing = editingTaskId === task.id;
                  const dueDateDisplay = task.due ? task.due.slice(0, 10) : null;

                  return (
                    <li key={task.id} className="px-5 py-4">
                      {isEditing ? (
                        <div className="space-y-2.5">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            aria-label="Edit task title"
                            className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                          />
                          <textarea
                            rows={2}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            aria-label="Edit task notes"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#0B121B] dark:text-slate-100"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => requestSaveEditedGoogleTask(task)}
                              className="min-h-[36px] rounded-lg bg-teal-600 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-500"
                            >
                              Save Changes
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTaskId(null)}
                              className="min-h-[36px] rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => requestToggleGoogleTask(task)}
                              aria-label={
                                isCompleted
                                  ? `Reopen Google Task '${task.title}'`
                                  : `Complete Google Task '${task.title}'`
                              }
                              className="mt-0.5 text-teal-600 dark:text-teal-400"
                            >
                              {isCompleted ? (
                                <CheckSquare className="h-5 w-5" aria-hidden="true" />
                              ) : (
                                <Square className="h-5 w-5" aria-hidden="true" />
                              )}
                            </button>

                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-semibold ${
                                  isCompleted
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {task.title}
                              </p>
                              {(dueDateDisplay || task.notes) && (
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                                  {dueDateDisplay && (
                                    <span className="tabular-nums">Due: {dueDateDisplay}</span>
                                  )}
                                  {dueDateDisplay && task.notes && (
                                    <span aria-hidden="true">·</span>
                                  )}
                                  {task.notes && <span>{task.notes}</span>}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTaskId(task.id);
                                setEditTitle(task.title);
                                setEditNotes(task.notes ?? '');
                              }}
                              aria-label={`Edit Google Task '${task.title}'`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => requestDeleteGoogleTask(task)}
                              aria-label={`Delete Google Task '${task.title}'`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-800 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      <ConfirmTaskActionModal
        pending={pendingConfirmation}
        isSubmitting={isConfirmingAction}
        onCancel={() => {
          if (!isConfirmingAction) {
            setPendingConfirmation(null);
          }
        }}
      />
    </section>
  );
};
