import { useCallback, useEffect, useState } from 'react'
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  type Todo,
  updateTodo,
} from './api/todos'
import './App.css'

type Theme = 'light' | 'dark'

function readStoredTheme(): Theme {
  try {
    const s = localStorage.getItem('theme')
    if (s === 'light' || s === 'dark') return s
  } catch {
    /* ignore */
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    return 'dark'
  return 'light'
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(readStoredTheme)
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')

  const load = useCallback(async () => {
    setError(null)
    const list = await fetchTodos()
    setTodos(list)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  useEffect(() => {
    let cancelled = false
    fetchTodos()
      .then((list) => {
        if (!cancelled) setTodos(list)
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : '목록을 불러오지 못했습니다.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setError(null)
    try {
      const created = await createTodo(title)
      setTodos((prev) => [created, ...prev])
      setNewTitle('')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '추가에 실패했습니다.')
    }
  }

  async function handleToggle(t: Todo) {
    setError(null)
    try {
      const updated = await updateTodo(t._id, { completed: !t.completed })
      setTodos((prev) =>
        prev.map((x) => (x._id === updated._id ? updated : x)),
      )
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '수정에 실패했습니다.')
    }
  }

  function startEdit(t: Todo) {
    setEditingId(t._id)
    setEditDraft(t.title)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditDraft('')
  }

  async function saveEdit(id: string) {
    const title = editDraft.trim()
    if (!title) {
      setError('제목을 입력하세요.')
      return
    }
    setError(null)
    try {
      const updated = await updateTodo(id, { title })
      setTodos((prev) =>
        prev.map((x) => (x._id === updated._id ? updated : x)),
      )
      cancelEdit()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '수정에 실패했습니다.')
    }
  }

  async function handleDelete(id: string) {
    setError(null)
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t._id !== id))
      if (editingId === id) cancelEdit()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '삭제에 실패했습니다.')
    }
  }

  return (
    <div className="todo-app">
      <header className="todo-app__header">
        <h1 className="todo-app__title">할 일</h1>
        <button
          type="button"
          className="todo-app__theme-toggle"
          onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          aria-label={
            theme === 'light' ? '어두운 배경으로 전환' : '밝은 배경으로 전환'
          }
        >
          {theme === 'light' ? '어두운 배경' : '밝은 배경'}
        </button>
      </header>

      {error && (
        <div className="todo-app__error" role="alert">
          {error}
          <button
            type="button"
            className="todo-app__retry"
            onClick={() => {
              setError(null)
              setLoading(true)
              load()
                .catch((e: unknown) =>
                  setError(
                    e instanceof Error
                      ? e.message
                      : '목록을 불러오지 못했습니다.',
                  ),
                )
                .finally(() => setLoading(false))
            }}
          >
            다시 시도
          </button>
        </div>
      )}

      <form className="todo-app__form" onSubmit={handleAdd}>
        <input
          className="todo-app__input"
          type="text"
          placeholder="새 할 일"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          autoComplete="off"
          aria-label="새 할 일"
        />
        <button className="todo-app__add" type="submit">
          추가
        </button>
      </form>

      {loading ? (
        <p className="todo-app__loading">불러오는 중…</p>
      ) : (
        <ul className="todo-app__list">
          {todos.length === 0 ? (
            <li className="todo-app__empty">할 일이 없습니다.</li>
          ) : (
            todos.map((t) => (
              <li key={t._id} className="todo-app__item">
                <label className="todo-app__check-wrap">
                  <input
                    type="checkbox"
                    className="todo-app__check"
                    checked={t.completed}
                    onChange={() => handleToggle(t)}
                    aria-label={`완료: ${t.title}`}
                  />
                </label>

                {editingId === t._id ? (
                  <div className="todo-app__edit">
                    <input
                      className="todo-app__input todo-app__input--inline"
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(t._id)
                        if (e.key === 'Escape') cancelEdit()
                      }}
                      autoFocus
                      aria-label="할 일 제목 수정"
                    />
                    <button
                      type="button"
                      className="todo-app__btn todo-app__btn--primary"
                      onClick={() => saveEdit(t._id)}
                    >
                      저장
                    </button>
                    <button
                      type="button"
                      className="todo-app__btn"
                      onClick={cancelEdit}
                    >
                      취소
                    </button>
                  </div>
                ) : (
                  <>
                    <span
                      className={
                        t.completed
                          ? 'todo-app__text todo-app__text--done'
                          : 'todo-app__text'
                      }
                    >
                      {t.title}
                    </span>
                    <div className="todo-app__actions">
                      <button
                        type="button"
                        className="todo-app__btn"
                        onClick={() => startEdit(t)}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="todo-app__btn todo-app__btn--danger"
                        onClick={() => handleDelete(t._id)}
                      >
                        삭제
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}
