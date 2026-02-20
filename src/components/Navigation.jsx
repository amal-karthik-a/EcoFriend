import { NavLink } from 'react-router-dom';
import { Leaf, Activity, BookOpen, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navigation() {
  const { currentUser, logout } = useAuth();

  return (
    <nav className="glass-panel sticky top-0 z-50 rounded-none border-t-0 border-x-0 mx-0 mt-0 sm:mx-4 sm:mt-4 sm:rounded-2xl flex items-center justify-between px-6 py-4">
      <div className="flex items-center gap-2">
        <Leaf className="w-6 h-6 text-[var(--color-eco-neon)]" />
        <span className="text-xl font-bold tracking-tight eco-gradient-text">EcoLoad</span>
      </div>
      
      <div className="flex gap-6 items-center">
        <NavLink 
          to="/" 
          end
          className={({ isActive }) => `flex items-center gap-2 text-sm font-medium transition-colors hover:text-white ${isActive ? 'text-[var(--color-eco-neon)]' : 'text-slate-400'}`}
        >
          <Activity className="w-4 h-4" /> Analyze
        </NavLink>
        <NavLink 
          to="/learn" 
          className={({ isActive }) => `flex items-center gap-2 text-sm font-medium transition-colors hover:text-white ${isActive ? 'text-[var(--color-eco-neon)]' : 'text-slate-400'}`}
        >
          <BookOpen className="w-4 h-4" /> Learn
        </NavLink>
        
        <div className="w-px h-4 bg-slate-700 mx-2"></div>

        {currentUser ? (
          <>
            <NavLink 
              to="/history" 
              className={({ isActive }) => `flex items-center gap-2 text-sm font-medium transition-colors hover:text-white ${isActive ? 'text-[var(--color-eco-neon)]' : 'text-slate-400'}`}
            >
              <User className="w-4 h-4" /> History
            </NavLink>
            <button 
              onClick={() => logout()}
              className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-red-400 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <NavLink 
            to="/auth" 
            className="bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium py-1.5 px-4 rounded-full transition-colors border border-white/10"
          >
            Sign In
          </NavLink>
        )}
      </div>
    </nav>
  );
}
