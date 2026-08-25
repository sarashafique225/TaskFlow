import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { Trash2, Shield } from 'lucide-react';

export default function AdminPanel() {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBoards = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/boards');
      setBoards(res.data);
    } catch {
      setError('Could not load boards.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBoards(); }, []);

  const deleteBoard = async (id) => {
    if (!confirm('Delete this board and all its tasks?')) return;
    try {
      await api.delete(`/boards/${id}`);
      toast.success('Board deleted');
      fetchBoards();
    } catch {
      toast.error('Could not delete board');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex items-center gap-2">
          <Shield className="h-6 w-6 text-indigo-400" />
          <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
        </div>

        {loading && <div className="animate-pulse text-slate-400">Loading...</div>}
        {error && <div className="rounded-lg border border-red-900 bg-red-950/40 p-4 text-red-300">{error}</div>}

        {!loading && !error && (
          boards.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-slate-500">
              No boards exist yet.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900 text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Board</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Members</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {boards.map((b) => (
                    <tr key={b._id} className="border-t border-slate-800 bg-slate-900/40">
                      <td className="px-4 py-3 font-medium text-white">{b.title}</td>
                      <td className="px-4 py-3 text-slate-400">{b.owner?.name}</td>
                      <td className="px-4 py-3 text-slate-400">{b.members?.length || 0}</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => deleteBoard(b._id)} className="rounded-lg p-2 text-red-400 hover:bg-red-950/40">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
}