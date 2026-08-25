import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { ArrowLeft, Paperclip, Trash2, Calendar } from 'lucide-react';

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTask = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/tasks/${id}`);
        setTask(res.data);
      } catch {
        setError('Could not load this task.');
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  const deleteTask = async () => {
    if (!confirm('Delete this task permanently?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted');
      navigate(-1);
    } catch {
      toast.error('You are not allowed to delete this task');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-8 animate-pulse text-slate-400">Loading task...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-8">
          <div className="rounded-lg border border-red-900 bg-red-950/40 p-4 text-red-300">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="mx-auto max-w-3xl px-6 py-8">
        <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="mb-4 flex items-start justify-between">
            <h1 className="text-xl font-bold text-white">{task.title}</h1>
            {(user?.role === 'admin' || task.createdBy === user?.id) && (
              <button onClick={deleteTask} className="rounded-lg p-2 text-red-400 hover:bg-red-950/40">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="mb-4 text-sm text-slate-300">{task.description || 'No description provided.'}</p>

          <div className="mb-4 flex flex-wrap gap-3 text-xs">
            <span className="rounded-full px-3 py-1 font-medium bg-slate-800 text-slate-300">
              {task.priority} priority
            </span>
            <span className="rounded-full bg-slate-800 px-3 py-1 font-medium text-slate-300">{task.status}</span>
            {task.dueDate && (
              <span className="flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1 font-medium text-slate-300">
                <Calendar className="h-3 w-3" />
                {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>

            {task.attachmentUrl && (
            <a
              href={task.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-fit items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-indigo-400 hover:bg-slate-800"
            >
              <Paperclip className="h-4 w-4" />
              View Attachment
            </a>
          )}

          {!task.attachmentUrl && (
            <p className="text-xs text-slate-600">No attachment on this task.</p>
          )}
        </div>
      </div>
    </div>
  );
}