import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { Plus, ListTodo, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

const STATUS_COLORS = { todo: '#64748b', 'in-progress': '#6366f1', done: '#22c55e' };
const PRIORITY_COLORS = { low: '#22c55e', medium: '#eab308', high: '#ef4444' };

export default function Dashboard() {
  const [boards, setBoards] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newBoardTitle, setNewBoardTitle] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const boardsRes = await api.get('/boards');
      setBoards(boardsRes.data);
      const tasksArrays = await Promise.all(
        boardsRes.data.map((b) => api.get(`/tasks/board/${b._id}`))
      );
      setAllTasks(tasksArrays.flatMap((r) => r.data));
    } catch (err) {
      setError('Could not load your dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const createBoard = async (e) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    try {
      await api.post('/boards', { title: newBoardTitle });
      setNewBoardTitle('');
      toast.success('Board created');
      fetchData();
    } catch {
      toast.error('Could not create board');
    }
  };

  const statusData = ['todo', 'in-progress', 'done'].map((s) => ({
    name: s, value: allTasks.filter((t) => t.status === s).length,
  }));
  const priorityData = ['low', 'medium', 'high'].map((p) => ({
    name: p, value: allTasks.filter((t) => t.priority === p).length,
  }));
  const overdue = allTasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;
  const doneCount = allTasks.filter((t) => t.status === 'done').length;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-white">Dashboard</h1>

        {loading && <div className="animate-pulse text-slate-400">Loading your workspace...</div>}
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-900 bg-red-950/40 p-4 text-red-300">
            <AlertTriangle className="h-5 w-5" /> {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard icon={<ListTodo className="h-5 w-5 text-indigo-400" />} label="Total Tasks" value={allTasks.length} />
              <StatCard icon={<CheckCircle2 className="h-5 w-5 text-green-400" />} label="Completed" value={doneCount} />
              <StatCard icon={<Clock className="h-5 w-5 text-red-400" />} label="Overdue" value={overdue} />
            </div>

            {allTasks.length > 0 && (
              <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <ChartCard title="Tasks by Status">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                        {statusData.map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Tasks by Priority">
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={priorityData}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                      <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {priorityData.map((d) => <Cell key={d.name} fill={PRIORITY_COLORS[d.name]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>
            )}

            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Your Boards</h2>
              <form onSubmit={createBoard} className="flex gap-2">
                <input
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  placeholder="New board name"
                  className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-sm text-white outline-none focus:border-indigo-500"
                />
                <button className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
                  <Plus className="h-4 w-4" /> Create
                </button>
              </form>
            </div>

            {boards.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-slate-500">
                No boards yet — create your first board above to get started.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {boards.map((b) => (
                  <Link
                    key={b._id}
                    to={`/board/${b._id}`}
                    className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-indigo-600 hover:bg-slate-900"
                  >
                    <h3 className="font-semibold text-white">{b.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{b.description || 'No description'}</p>
                    <p className="mt-3 text-xs text-slate-500">
                      {allTasks.filter((t) => t.board === b._id).length} tasks
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <div className="rounded-lg bg-slate-800 p-3">{icon}</div>
      <div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <h3 className="mb-2 text-sm font-semibold text-slate-300">{title}</h3>
      {children}
    </div>
  );
}