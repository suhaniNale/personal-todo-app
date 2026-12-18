import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import TaskForm from '../components/TaskForm.jsx';
import TaskItem from '../components/TaskItem.jsx';

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'all', label: 'All' },
];

const EMPTY = {
  pending: 'Nothing pending. Add a task to get started.',
  overdue: 'No overdue tasks.',
  upcoming: 'No upcoming tasks with a due date.',
  completed: 'No completed tasks yet.',
  all: 'No tasks yet. Add your first one.',
};

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ pending: 0, completed: 0, overdue: 0, upcoming: 0, total: 0 });
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('due');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | task
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => setQ(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    try {
      const params = { status, sort };
      if (priority) params.priority = priority;
      if (q) params.q = q;
      const [list, s] = await Promise.all([api.listTasks(params), api.taskStats()]);
      setTasks(list.tasks);
      setStats(s);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, priority, sort, q]);

  useEffect(() => { load(); }, [load]);

  const save = async (data) => {
    if (editing === 'new') await api.createTask(data);
    else await api.updateTask(editing._id, data);
    setEditing(null);
    load();
  };

  const toggle = async (task) => {
    try { await api.setCompleted(task._id, !task.completed); load(); } catch (err) { setError(err.message); }
  };

  const remove = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try { await api.deleteTask(task._id); load(); } catch (err) { setError(err.message); }
  };

  const filtering = Boolean(q || priority);

  return (
    <>
      <div className="page-head">
        <h1>My tasks</h1>
        <button className="btn primary" onClick={() => setEditing('new')}>New task</button>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={status === t.key}
            className={`tab ${status === t.key ? 'active' : ''} ${t.key === 'overdue' && stats.overdue ? 'alert-tab' : ''}`}
            onClick={() => setStatus(t.key)}
          >
            <span className="tab-count">{t.key === 'all' ? stats.total : stats[t.key]}</span>
            <span className="tab-label">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="filters">
        <input type="search" placeholder="Search title or description" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search tasks" />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">Any priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
          <option value="due">Sort: due date</option>
          <option value="priority">Sort: priority</option>
          <option value="newest">Sort: newest</option>
        </select>
      </div>

      {error && <div className="alert error" role="alert">{error}</div>}

      {loading ? (
        <p className="muted">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <p className="empty">{filtering ? 'No tasks match your search or filters.' : EMPTY[status]}</p>
      ) : (
        <ul className="tasks">
          {tasks.map((t) => (
            <TaskItem key={t._id} task={t} onToggle={toggle} onEdit={setEditing} onDelete={remove} />
          ))}
        </ul>
      )}

      {editing && (
        <TaskForm task={editing === 'new' ? null : editing} onSave={save} onCancel={() => setEditing(null)} />
      )}
    </>
  );
}
