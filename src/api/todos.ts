export type Todo = {
  _id: string
  title: string
  completed: boolean
  createdAt?: string
}

/** `${VITE_API_URL}/todos` — env 미설정 시 개발은 Vite 프록시, 프로덕션은 localhost:5000 */
function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_URL?.trim().replace(/\/$/, '')
  if (fromEnv) return fromEnv
  if (import.meta.env.DEV) return ''
  return 'http://localhost:5000'
}

const TODOS_URL = `${apiBase()}/todos`

async function readError(res: Response): Promise<string> {
  try {
    const data = await res.json()
    if (data && typeof data.error === 'string') return data.error
  } catch {
    /* ignore */
  }
  return res.statusText || '요청에 실패했습니다.'
}

export async function fetchTodos(): Promise<Todo[]> {
  const res = await fetch(TODOS_URL)
  if (!res.ok) throw new Error(await readError(res))
  return res.json() as Promise<Todo[]>
}

export async function createTodo(title: string): Promise<Todo> {
  const res = await fetch(TODOS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, completed: false }),
  })
  if (!res.ok) throw new Error(await readError(res))
  return res.json() as Promise<Todo>
}

export async function updateTodo(
  id: string,
  patch: { title?: string; completed?: boolean },
): Promise<Todo> {
  const res = await fetch(`${TODOS_URL}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  })
  if (!res.ok) throw new Error(await readError(res))
  return res.json() as Promise<Todo>
}

export async function deleteTodo(id: string): Promise<void> {
  const res = await fetch(`${TODOS_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
  if (res.status === 204) return
  if (!res.ok) throw new Error(await readError(res))
}
