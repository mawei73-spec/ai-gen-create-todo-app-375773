'use client'

import { useState, useRef, useEffect } from 'react'
import cx from '@/component/cx'

type Filter = 'all' | 'active' | 'completed'

interface Todo {
  id: number
  text: string
  completed: boolean
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, text: 'Build something awesome', completed: false },
    { id: 2, text: 'Style it with Tailwind', completed: true },
    { id: 3, text: 'Ship it 🚀', completed: false },
  ])
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editText, setEditText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const editRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingId !== null) editRef.current?.focus()
  }, [editingId])

  const addTodo = () => {
    const trimmed = input.trim()
    if (!trimmed) return
    setTodos(prev => [
      ...prev,
      { id: Date.now(), text: trimmed, completed: false },
    ])
    setInput('')
    inputRef.current?.focus()
  }

  const toggleTodo = (id: number) => {
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  const deleteTodo = (id: number) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id)
    setEditText(todo.text)
  }

  const commitEdit = () => {
    const trimmed = editText.trim()
    if (trimmed && editingId !== null) {
      setTodos(prev =>
        prev.map(t => (t.id === editingId ? { ...t, text: trimmed } : t))
      )
    }
    setEditingId(null)
  }

  const clearCompleted = () => {
    setTodos(prev => prev.filter(t => !t.completed))
  }

  const toggleAll = () => {
    const allDone = todos.every(t => t.completed)
    setTodos(prev => prev.map(t => ({ ...t, completed: !allDone })))
  }

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const activeCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length

  const filters: { label: string; value: Filter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'completed' },
  ]

  return (
    <div className="min-h-screen bg-layer-1 flex flex-col items-center py-16 px-4">
      {/* Title */}
      <div className="mb-10 text-center animate-fade-in">
        <h1 className="text-5xl font-bold text-text-primary tracking-tight mb-2">
          My Todos
        </h1>
        <p className="text-text-secondary text-sm">
          {activeCount} task{activeCount !== 1 ? 's' : ''} remaining
        </p>
      </div>

      <div className="w-full max-w-lg animate-slide-up">
        {/* Add Input */}
        <div className="flex gap-3 mb-6">
          {todos.length > 0 && (
            <button
              onClick={toggleAll}
              title="Toggle all"
              className="flex-shrink-0 w-10 h-10 rounded-xl bg-layer-2 border border-white/10 text-text-secondary hover:text-brand hover:border-brand/50 transition-all flex items-center justify-center text-lg"
            >
              ↓
            </button>
          )}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            placeholder="What needs to be done?"
            className="flex-1 bg-layer-2 border border-white/10 rounded-xl px-4 py-3 text-text-primary placeholder-text-tertiary focus:outline-none focus:border-brand/60 focus:ring-1 focus:ring-brand/30 transition-all text-sm"
          />
          <button
            onClick={addTodo}
            disabled={!input.trim()}
            className="flex-shrink-0 px-5 py-3 rounded-xl bg-brand text-white font-semibold text-sm hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Add
          </button>
        </div>

        {/* Todo List */}
        <div className="bg-layer-2 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-text-tertiary text-sm">
              {filter === 'completed'
                ? 'No completed tasks yet'
                : filter === 'active'
                ? 'Nothing active — take a break!'
                : 'Add your first task above ↑'}
            </div>
          ) : (
            <ul>
              {filtered.map((todo, idx) => (
                <li
                  key={todo.id}
                  className={cx(
                    'group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-layer-3/40',
                    idx !== filtered.length - 1 && 'border-b border-white/[0.06]'
                  )}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={cx(
                      'flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all',
                      todo.completed
                        ? 'bg-brand border-brand text-white'
                        : 'border-white/20 hover:border-brand/60'
                    )}
                    aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {todo.completed && (
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 12 12">
                        <path
                          d="M2 6l3 3 5-5"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>

                  {/* Text / Edit */}
                  {editingId === todo.id ? (
                    <input
                      ref={editRef}
                      value={editText}
                      onChange={e => setEditText(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') commitEdit()
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                      onBlur={commitEdit}
                      className="flex-1 bg-layer-3 border border-brand/40 rounded-lg px-3 py-1.5 text-text-primary text-sm focus:outline-none focus:border-brand/70"
                    />
                  ) : (
                    <span
                      onDoubleClick={() => startEdit(todo)}
                      className={cx(
                        'flex-1 text-sm leading-relaxed cursor-default select-none',
                        todo.completed
                          ? 'line-through text-text-tertiary'
                          : 'text-text-primary'
                      )}
                      title="Double-click to edit"
                    >
                      {todo.text}
                    </span>
                  )}

                  {/* Edit + Delete */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => startEdit(todo)}
                      className="w-7 h-7 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-layer-3 flex items-center justify-center transition-all text-xs"
                      aria-label="Edit"
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="w-7 h-7 rounded-lg text-text-tertiary hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition-all text-sm"
                      aria-label="Delete"
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Footer */}
          {todos.length > 0 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.06] bg-layer-1/40">
              {/* Filter Pills */}
              <div className="flex gap-1">
                {filters.map(f => (
                  <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    className={cx(
                      'px-3 py-1 rounded-lg text-xs font-medium transition-all',
                      filter === f.value
                        ? 'bg-brand text-white'
                        : 'text-text-secondary hover:text-text-primary hover:bg-layer-3'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Clear completed */}
              {completedCount > 0 && (
                <button
                  onClick={clearCompleted}
                  className="text-xs text-text-tertiary hover:text-red-400 transition-colors"
                >
                  Clear {completedCount} completed
                </button>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-text-tertiary text-xs mt-4">
          Double-click any task to edit it
        </p>
      </div>
    </div>
  )
}
