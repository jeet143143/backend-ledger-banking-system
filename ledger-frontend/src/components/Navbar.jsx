import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  async function handleLogout() {
    try {
      await logout();
      showToast('Logged out successfully');
      navigate('/login');
    } catch {
      showToast('Could not log out', 'error');
    }
  }

  const linkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
    }`;

  return (
    <nav className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
          LedgerWallet
        </Link>

        {/* Desktop links */}
        {user && (
          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/send" className={linkClass}>
              Send Money
            </NavLink>
            <NavLink to="/history" className={linkClass}>
              History
            </NavLink>
            {user.systemUser && (
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Toggle dark mode"
          >
            {darkMode ? 'Light' : 'Dark'}
          </button>

          {user ? (
            <>
              <span className="hidden sm:inline text-sm text-slate-600 dark:text-slate-300">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                Logout
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="md:hidden px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm cursor-pointer"
                aria-label="Toggle menu"
              >
                Menu
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Register
              </NavLink>
            </div>
          )}
        </div>
      </div>

      {/* Mobile links */}
      {user && menuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-col gap-1">
          <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>
            Dashboard
          </NavLink>
          <NavLink to="/send" className={linkClass} onClick={() => setMenuOpen(false)}>
            Send Money
          </NavLink>
          <NavLink to="/history" className={linkClass} onClick={() => setMenuOpen(false)}>
            History
          </NavLink>
          {user.systemUser && (
            <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>
              Admin
            </NavLink>
          )}
        </div>
      )}
    </nav>
  );
}
