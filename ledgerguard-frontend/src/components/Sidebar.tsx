import { LayoutDashboard, Receipt, BarChart3, Settings, LogOut } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Billing Ledger', path: '/dashboard/billing', icon: Receipt },
    { name: 'Analytics', path: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className="hidden md:flex w-64 flex-col h-screen fixed left-0 top-0 z-20"
        style={{
          background: 'linear-gradient(180deg, #1a2340 0%, #1e2a4a 60%, #1a2340 100%)',
          borderRight: '1px solid rgba(99,131,220,0.15)',
        }}
      >
        {/* Brand */}
        <div
          className="h-16 flex items-center px-6 gap-3"
          style={{ borderBottom: '1px solid rgba(99,131,220,0.15)' }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #4267d4 0%, #6a8ef0 100%)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" opacity="0.9" />
              <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>
          <h1 className="text-lg font-bold tracking-wide" style={{ color: '#a8bfff' }}>
            LedgerGuard
          </h1>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group"
                style={
                  isActive
                    ? {
                        background: 'linear-gradient(135deg, #3b5fe2 0%, #5b7ff5 100%)',
                        color: '#fff',
                        boxShadow: '0 4px 14px rgba(59,95,226,0.35)',
                      }
                    : { color: '#8899cc' }
                }
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLElement).style.background = 'rgba(99,131,220,0.12)';
                    (e.currentTarget as HTMLElement).style.color = '#c0d0ff';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                    (e.currentTarget as HTMLElement).style.color = '#8899cc';
                  }
                }}
              >
                <Icon size={19} />
                <span className="text-sm font-medium">{item.name}</span>
                {isActive && (
                  <span
                    className="ml-auto w-1.5 h-1.5 rounded-full"
                    style={{ background: '#a8bfff' }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3" style={{ borderTop: '1px solid rgba(99,131,220,0.15)' }}>
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-all duration-200 text-left"
            style={{ color: '#f87171' }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'rgba(248,113,113,0.1)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'transparent';
            }}
          >
            <LogOut size={19} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <div
        className="md:hidden fixed bottom-0 left-0 right-0 z-20 flex items-center justify-around px-2 py-2"
        style={{
          background: '#1a2340',
          borderTop: '1px solid rgba(99,131,220,0.2)',
        }}
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all"
              style={{ color: isActive ? '#6a8ef0' : '#8899cc' }}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{item.name.split(' ')[0]}</span>
            </Link>
          );
        })}
        <button
          onClick={() => navigate('/login')}
          className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl"
          style={{ color: '#f87171' }}
        >
          <LogOut size={20} />
          <span className="text-[10px] font-medium">Logout</span>
        </button>
      </div>
    </>
  );
};

export default Sidebar;
