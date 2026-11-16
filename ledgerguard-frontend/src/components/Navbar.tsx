import { Bell, Search, UserCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const userName = userInfo.name || 'Admin';
  const userRole = userInfo.role || 'Admin';
  const initial = userName.charAt(0).toUpperCase();
  const [globalSearch, setGlobalSearch] = useState('');
  const navigate = useNavigate();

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
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(99,131,220,0.15)',
        boxShadow: '0 2px 16px rgba(66,103,212,0.07)',
      }}
    >
      <form onSubmit={handleSearch} className="flex-1 max-w-xs sm:max-w-sm lg:max-w-md md:ml-6">
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{
            background: '#f0f4ff',
            border: '1.5px solid #d6e0f5',
          }}
        >
          <Search size={16} style={{ color: '#7a8baa' }} />
          <input
            type="text"
            placeholder="Search transactions, tenants..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-sm"
            style={{ color: '#374263' }}
          />
        </div>
      </form>

      <div className="flex items-center gap-4 ml-4">
        <button className="relative p-1" style={{ color: '#7a8baa' }}>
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
          style={{ borderLeft: '1.5px solid #d6e0f5' }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #3b5fe2 0%, #6a8ef0 100%)' }}
          >
            {initial}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold leading-tight" style={{ color: '#1a2340' }}>
              {userName}
            </p>
            <p className="text-xs" style={{ color: '#9aaac5' }}>
              {userRole}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;