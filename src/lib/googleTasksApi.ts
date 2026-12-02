export interface GoogleTaskList {
  id: string;
  title: string;
  updated?: string;
}

export interface GoogleTaskItem {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
  completed?: string;
  updated?: string;
}

const TASKS_BASE_URL = 'https://tasks.googleapis.com/tasks/v1';

async function parseGoogleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Google Tasks request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // Ignore JSON parse failure on error body
    }
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export async function fetchTaskLists(accessToken: string): Promise<GoogleTaskList[]> {
  const res = await fetch(`${TASKS_BASE_URL}/users/@me/lists?maxResults=50`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const data = await parseGoogleResponse<{ items?: GoogleTaskList[] }>(res);
  return data.items ?? [];
}

export async function createTaskList(
  accessToken: string,
  title: string
): Promise<GoogleTaskList> {
  const res = await fetch(`${TASKS_BASE_URL}/users/@me/lists`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });
  return parseGoogleResponse<GoogleTaskList>(res);
}

export async function fetchTasks(
  accessToken: string,
  taskListId: string
): Promise<GoogleTaskItem[]> {
  const params = new URLSearchParams({
    showCompleted: 'true',
    showHidden: 'true',
    maxResults: '100',
  });
  const res = await fetch(
    `${TASKS_BASE_URL}/lists/${encodeURIComponent(taskListId)}/tasks?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  const data = await parseGoogleResponse<{ items?: GoogleTaskItem[] }>(res);
  return data.items ?? [];
}

export async function createTask(
  accessToken: string,
  taskListId: string,
  payload: { title: string; notes?: string; dueIsoDate?: string }
): Promise<GoogleTaskItem> {
  const body: Record<string, string> = {
    title: payload.title,
  };
  if (payload.notes?.trim()) {
    body.notes = payload.notes.trim();
  }
  if (payload.dueIsoDate) {
    // Google Tasks expects RFC 3339 timestamp; date component is used for due dates
    body.due = `${payload.dueIsoDate}T00:00:00.000Z`;
  }

  const res = await fetch(
    `${TASKS_BASE_URL}/lists/${encodeURIComponent(taskListId)}/tasks`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );
  return parseGoogleResponse<GoogleTaskItem>(res);
}

export async function updateTask(
  accessToken: string,
  taskListId: string,
  taskId: string,
  patch: Partial<Pick<GoogleTaskItem, 'title' | 'notes' | 'status' | 'due'>>
): Promise<GoogleTaskItem> {
  const res = await fetch(
    `${TASKS_BASE_URL}/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(patch),
    }
  );
  return parseGoogleResponse<GoogleTaskItem>(res);
}

export async function deleteTask(
  accessToken: string,
  taskListId: string,
  taskId: string
): Promise<void> {
  const res = await fetch(
    `${TASKS_BASE_URL}/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  await parseGoogleResponse<void>(res);
}
