import { Bell, Moon, Search, Sun } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useTheme from '../context/useTheme';
import type { UserInfo } from '../types/billing';

const Navbar = () => {
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}') as UserInfo;
  const userName = userInfo.name || 'Admin';
  const userRole = userInfo.role || 'Admin';
  const initial = userName.charAt(0).toUpperCase();
  const [globalSearch, setGlobalSearch] = useState('');
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      // Redirect to billing page with search query
      navigate(`/dashboard/billing?search=${encodeURIComponent(globalSearch)}`);
    }
  };

  return (
    <header
      className="sticky top-0 z-10 flex h-[68px] items-center justify-between px-4 sm:px-6 lg:px-8"
      style={{
        background: 'var(--surface-solid)',
        borderBottom: '1px solid var(--border-color)',
      }}
    >
      <form onSubmit={handleSearch} className="max-w-xs flex-1 sm:max-w-sm lg:max-w-md">
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2"
          style={{
            background: 'var(--surface-muted)',
            border: '1px solid var(--border-color)',
          }}
        >
          <Search size={16} style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search transactions, tenants..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="w-full border-none bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
      </form>

      <div className="ml-4 flex items-center gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="rounded-lg p-2 transition-colors hover:bg-blue-500/10"
          style={{ color: 'var(--text-secondary)' }}
        >
          {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
        </button>

        <button className="relative p-1" style={{ color: 'var(--text-secondary)' }} aria-label="Notifications">
          <Bell size={20} />
          <span className="absolute -right-1 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[9px] font-bold text-white">
            3
          </span>
        </button>

        <div
          className="flex items-center gap-3 rounded-xl px-3 py-1.5"
          style={{ border: '1px solid var(--border-color)' }}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            {initial}
          </div>
          <div className="hidden sm:block">
            <p className="theme-text text-sm font-bold leading-tight">{userName}</p>
            <p className="theme-muted text-[11px] font-semibold uppercase">{userRole}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;