import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';

const PRIORITY_LABEL = { high: 'High', medium: 'Medium', low: 'Low' };
const STATUS_LABEL = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

function priorityBadge(priority) {
  const cls =
    priority === 'high'
      ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
      : priority === 'low'
        ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300';
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cls}`}>
      {PRIORITY_LABEL[priority] || priority}
    </span>
  );
}

function statusBadge(status) {
  const cls =
    status === 'done'
      ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
      : status === 'in-progress'
        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
        : 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cls}`}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}

function formatDue(dueDate) {
  if (!dueDate) return 'No due date';
  const d = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dueDate;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Add-task form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');
  const [formError, setFormError] = useState('');

  // Controls — same recipe as the Task 2 to-do app, now fed by the API
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortMode, setSortMode] = useState('created');

  // Inline edit
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStatus, setEditStatus] = useState('todo');
  const [editPriority, setEditPriority] = useState('medium');
  const [editDueDate, setEditDueDate] = useState('');

  const [dark, setDark] = useState(
    () => !document.documentElement.classList.contains('dark') === false
  );

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (priorityFilter !== 'all') params.priority = priorityFilter;
      if (search.trim()) params.search = search.trim();
      const data = await api.listTasks(params);
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Could not load tasks.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, search]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const visibleTasks = useMemo(() => {
    const list = tasks.slice();
    if (sortMode === 'due') {
      list.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate < b.dueDate ? -1 : 1;
      });
    } else if (sortMode === 'priority') {
      list.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [tasks, sortMode]);

  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  function flash(msg) {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a task before adding it.');
      return;
    }
    setFormError('');
    try {
      const created = await api.createTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate || null
      });
      setTasks((prev) => [created, ...prev]);
      setTitle(''); setDescription(''); setDueDate(''); setPriority('medium');
      flash('Task added.');
    } catch (err) {
      setFormError(err.message || 'Could not add the task.');
    }
  }

  async function handleToggle(task) {
    try {
      const updated = await api.toggleTask(task.id);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      setError(err.message || 'Could not update the task.');
    }
  }

  async function handleDelete(task) {
    try {
      await api.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      flash('Task deleted.');
    } catch (err) {
      setError(err.message || 'Could not delete the task.');
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditStatus(task.status);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate || '');
  }

  async function saveEdit(task) {
    if (!editTitle.trim()) {
      setError('Title cannot be empty.');
      return;
    }
    try {
      const updated = await api.updateTask(task.id, {
        title: editTitle.trim(),
        status: editStatus,
        priority: editPriority,
        dueDate: editDueDate || null
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      setEditingId(null);
      flash('Task updated.');
    } catch (err) {
      setError(err.message || 'Could not update the task.');
    }
  }

  function toggleTheme() {
    const nowDark = document.documentElement.classList.toggle('dark');
    setDark(nowDark);
    try { localStorage.setItem('datheon-task4-theme', nowDark ? 'dark' : 'light'); } catch { /* ignore */ }
  }

  return (
    <div>
      <header className="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-black/90 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Task Manager</h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {user.name} &middot; Datheon Task 4
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button" onClick={toggleTheme} aria-label="Toggle dark / light mode"
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-sm hover:border-[#0099FF] focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
            >
              {dark ? '🌙 Dark' : '☀️ Light'}
            </button>
            <button
              type="button" onClick={onLogout}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-sm hover:border-[#0099FF] focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Your tasks live in the database — add, edit, filter and complete them from any device.
          {notice && <span className="block text-[#0099FF] mt-1" role="status">{notice}</span>}
          {error && <span className="block text-red-600 dark:text-red-400 mt-1" role="alert">{error}</span>}
        </p>

        {/* Add task form */}
        <form onSubmit={handleAdd} className="bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-xl p-4 sm:p-5 mb-6" noValidate>
          <label htmlFor="taskTitle" className="block text-sm font-medium mb-1">New task</label>
          <input
            id="taskTitle" type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Finish Datheon Task 4" maxLength={200} autoComplete="off"
            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF] mb-3"
          />
          <label htmlFor="taskDesc" className="block text-sm font-medium mb-1">Description <span className="text-gray-400 font-normal">(optional)</span></label>
          <textarea
            id="taskDesc" value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Short note about this task…" rows={2} maxLength={2000}
            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF] mb-3"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="dueInput" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Due date</label>
              <input
                id="dueInput" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
              />
            </div>
            <div>
              <label htmlFor="priorityInput" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Priority</label>
              <select
                id="priorityInput" value={priority} onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full px-4 py-2 rounded-lg bg-[#0099FF] text-white font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#0099FF] focus:ring-offset-2"
              >
                Add task
              </button>
            </div>
          </div>
          {formError && <p className="text-sm text-red-600 dark:text-red-400 mt-2" role="alert">{formError}</p>}
        </form>

        {/* Controls: search, filters, sort */}
        <div className="bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-xl p-4 mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label htmlFor="searchInput" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Search</label>
              <input
                id="searchInput" type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks…" autoComplete="off"
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
              />
            </div>
            <div>
              <label htmlFor="sortSelect" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Sort</label>
              <select
                id="sortSelect" value={sortMode} onChange={(e) => setSortMode(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
              >
                <option value="created">Newest first</option>
                <option value="due">Due date (earliest first)</option>
                <option value="priority">Priority (High first)</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mr-1">Status:</span>
            <div className="flex gap-2" role="group" aria-label="Filter by status">
              {['all', 'todo', 'in-progress', 'done'].map((s) => (
                <button
                  key={s} type="button" onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-full text-sm border ${
                    statusFilter === s
                      ? 'border-[#0099FF] bg-[#0099FF] text-white'
                      : 'border-gray-300 dark:border-gray-700'
                  }`}
                >
                  {s === 'all' ? 'All' : STATUS_LABEL[s]}
                </button>
              ))}
            </div>
            <select
              value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
              className="ml-auto px-3 py-1.5 rounded-full text-sm bg-white dark:bg-black border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0099FF]"
            >
              <option value="all">All priorities</option>
              <option value="high">High only</option>
              <option value="medium">Medium only</option>
              <option value="low">Low only</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300 mb-3" aria-live="polite">
          <span><strong>{total}</strong> total</span>
          <span><strong>{total - doneCount}</strong> active</span>
          <span><strong>{doneCount}</strong> done</span>
          <button type="button" onClick={loadTasks} className="ml-auto text-sm text-[#0099FF] hover:underline">Refresh</button>
        </div>

        {/* Task list */}
        {loading ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-10">Loading tasks…</p>
        ) : visibleTasks.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-10 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
            No tasks match — add one above, or clear the search / filters.
          </p>
        ) : (
          <ul className="space-y-3" aria-label="Task list">
            {visibleTasks.map((t) => (
              <li key={t.id} className="flex items-start gap-3 bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-xl p-4">
                <input
                  type="checkbox" checked={t.status === 'done'} onChange={() => handleToggle(t)}
                  aria-label="Mark complete"
                  className="mt-1 h-5 w-5 accent-[#0099FF] cursor-pointer shrink-0"
                />
                <div className="flex-1 min-w-0">
                  {editingId === t.id ? (
                    <div className="space-y-2">
                      <input
                        type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} maxLength={200}
                        aria-label="Edit task title"
                        className="w-full px-2 py-1 rounded-lg bg-white dark:bg-black border border-[#0099FF] focus:outline-none"
                      />
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={editStatus} onChange={(e) => setEditStatus(e.target.value)} aria-label="Edit status"
                          className="px-2 py-1 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 text-sm"
                        >
                          <option value="todo">To Do</option>
                          <option value="in-progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                        <select
                          value={editPriority} onChange={(e) => setEditPriority(e.target.value)} aria-label="Edit priority"
                          className="px-2 py-1 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 text-sm"
                        >
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                        <input
                          type="date" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} aria-label="Edit due date"
                          className="px-2 py-1 rounded-lg bg-white dark:bg-black border border-gray-300 dark:border-gray-700 text-sm"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => saveEdit(t)} className="text-sm px-3 py-1 rounded-lg bg-[#0099FF] text-white">Save</button>
                        <button type="button" onClick={() => setEditingId(null)} className="text-sm px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-700">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <span className={`task-text block break-words ${t.status === 'done' ? 'completed' : ''}`}>{t.title}</span>
                      {t.description && (
                        <span className="block text-sm text-gray-600 dark:text-gray-300 mt-1 break-words">{t.description}</span>
                      )}
                      <span className="block text-xs text-gray-500 dark:text-gray-400 mt-1">Due: {formatDue(t.dueDate)}</span>
                      <span className="flex gap-2 mt-2">{statusBadge(t.status)}{priorityBadge(t.priority)}</span>
                    </>
                  )}
                </div>
                {editingId !== t.id && (
                  <span className="flex flex-col sm:flex-row gap-2 shrink-0">
                    <button type="button" onClick={() => startEdit(t)} className="text-sm px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-700 hover:border-[#0099FF]">Edit</button>
                    <button type="button" onClick={() => handleDelete(t)} className="text-sm px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-700 text-red-600 dark:text-red-400 hover:border-red-500">Delete</button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className="max-w-3xl mx-auto px-4 pb-8 text-xs text-gray-400 dark:text-gray-500">
        Datheon Task 4 — Full-Stack Task Management System. React + Express + MongoDB + JWT.
      </footer>
    </div>
  );
}
