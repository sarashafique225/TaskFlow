import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { ArrowLeft, Plus, Paperclip } from 'lucide-react';

const COLUMNS = [
  { key: 'todo', label: 'To Do', color: 'bg-slate-700' },
  { key: 'in-progress', label: 'In Progress', color: 'bg-indigo-600' },
  { key: 'done', label: 'Done', color: 'bg-green-600' },
];

export default function BoardView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '' });
  const [file, setFile] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const fetchTasks = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/tasks/board/${id}`);
      setTasks(res.data);
    } catch {
      setError('Could not load tasks for this board.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
    socket.emit('joinBoard', id);
    socket.on('taskUpdated', (task) => {
      if (task.board !== id) return;
      toast(`Task "${task.title}" updated in real time`, { icon: '🔄' });
      setTasks((prev) => {
        const exists = prev.find((t) => t._id === task._id);
        return exists ? prev.map((t) => (t._id === task._id ? task : t)) : [...prev, task];
      });
    });
    return () => socket.disconnect();
  }, [id]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (form.dueDate && new Date(form.dueDate) < new Date().setHours(0, 0, 0, 0)) e.dueDate = 'Due date must be in the future';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append('board', id);
    if (file) data.append('attachment', file);
    try {
      await api.post('/tasks', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Task created');
      setForm({ title: '', description: '', priority: 'medium', dueDate: '' });
      setFile(null);
      setShowForm(false);
      fetchTasks();
    } catch {
      toast.error('Could not create task');
    }
  };

  const moveTask = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      fetchTasks();
    } catch {
      toast.error('Could not update task');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <button onClick={() => navigate('/dashboard')} className="mb-4 flex items-center gap-1 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>

        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Board</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" /> New Task
          </button>
        </div>

        {showForm && (
          <form onSubmit={createTask} className="mb-8 space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <div>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Task title"
                className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-white outline-none focus:border-indigo-500"
              />
              {formErrors.title && <p className="mt-1 text-xs text-red-400">{formErrors.title}</p>}
            </div>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Description (optional)"
              className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-white outline-none focus:border-indigo-500"
              rows={2}
            />
            <div className="flex flex-wrap gap-3">
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-white outline-none focus:border-indigo-500"
              >
                <option value="low">Low priority</option>
                <option value="medium">Medium priority</option>
                <option value="high">High priority</option>
              </select>
              <div>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-white outline-none focus:border-indigo-500"
                />
                {formErrors.dueDate && <p className="mt-1 text-xs text-red-400">{formErrors.dueDate}</p>}
              </div>
              <input type="file" onChange={(e) => setFile(e.target.files[0])} className="text-sm text-slate-400" />
            </div>
            <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">
              Add Task
            </button>
          </form>
        )}

        {loading && <div className="animate-pulse text-slate-400">Loading tasks...</div>}
        {error && <div className="rounded-lg border border-red-900 bg-red-950/40 p-4 text-red-300">{error}</div>}

        {!loading && !error && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.key} className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.color}`}></span>
                  <h3 className="font-semibold text-white">{col.label}</h3>
                  <span className="text-xs text-slate-500">
                    {tasks.filter((t) => t.status === col.key).length}
                  </span>
                </div>

                {tasks.filter((t) => t.status === col.key).length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-800 p-4 text-center text-xs text-slate-600">
                    No tasks here
                  </p>
                ) : (
                  <div className="space-y-3">
                    {tasks.filter((t) => t.status === col.key).map((task) => (
                      <Link
                        key={task._id}
                        to={`/task/${task._id}`}
                        className="block rounded-lg border border-slate-800 bg-slate-900 p-3 hover:border-indigo-600"
                      >
                        <p className="text-sm font-medium text-white">{task.title}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            task.priority === 'high' ? 'bg-red-900 text-red-300' :
                            task.priority === 'medium' ? 'bg-yellow-900 text-yellow-300' : 'bg-green-900 text-green-300'
                          }`}>
                            {task.priority}
                          </span>
                          {task.attachmentUrl && <Paperclip className="h-3.5 w-3.5 text-slate-500" />}
                        </div>
                        <select
                          value={task.status}
                          onClick={(e) => e.preventDefault()}
                          onChange={(e) => { e.preventDefault(); moveTask(task._id, e.target.value); }}
                          className="mt-2 w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300"
                        >
                          <option value="todo">To Do</option>
                          <option value="in-progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}