import { Bell, Moon, Search, Sun } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useTheme from '../context/useTheme';
import type { UserInfo } from '../types/billing';

const Navbar = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}') as UserInfo;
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
      className="h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-10"
      style={{
        background: 'var(--surface)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        boxShadow: '0 2px 16px rgba(66,103,212,0.07)',
      }}
    >
      <form onSubmit={handleSearch} className="flex-1 max-w-xs sm:max-w-sm lg:max-w-md md:ml-6">
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{
            background: 'var(--surface-muted)',
            border: '1.5px solid var(--border-color)',
          }}
        >
          <Search size={16} style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search transactions, tenants..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-sm"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
      </form>

      <div className="flex items-center gap-4 ml-4">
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
          <span
            className="absolute -top-0.5 -right-0.5 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-bold"
            style={{ background: 'linear-gradient(135deg, #3b5fe2, #5b7ff5)' }}
          >
            3
          </span>
        </button>

        <div
          className="flex items-center gap-2 pl-4"
          style={{ borderLeft: '1.5px solid var(--border-color)' }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #3b5fe2 0%, #6a8ef0 100%)' }}
          >
            {initial}
          </div>
          <div className="hidden sm:block">
            <p className="theme-text text-sm font-semibold leading-tight">
              {userName}
            </p>
            <p className="theme-muted text-xs">
              {userRole}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;