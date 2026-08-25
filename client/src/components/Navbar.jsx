import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Shield, LogOut, Layers } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-lg font-bold text-white">
          <Layers className="h-6 w-6 text-indigo-400" />
          TaskFlow
        </Link>
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white">
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white">
              <Shield className="h-4 w-4" /> Admin
            </Link>
          )}
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
            {user?.name} · {user?.role}
          </span>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>
    </nav>
  );
}