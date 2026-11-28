import { BarChart3, LayoutDashboard, LogOut, Receipt, Settings } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const menuItems = [
  { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Billing Ledger', path: '/dashboard/billing', icon: Receipt },
  { name: 'Analytics', path: '/dashboard/analytics', icon: BarChart3 },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];

const Sidebar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => (
    pathname === path || (path !== '/dashboard' && pathname.startsWith(`${path}/`))
  );

  return (
    <>
      <aside
        className="fixed left-0 top-0 z-20 hidden h-screen w-64 flex-col md:flex"
        style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)' }}
      >
        <div
          className="flex h-16 items-center gap-3 px-6"
          style={{ borderBottom: '1px solid var(--sidebar-border)' }}
        >
          <div
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
            style={{ background: 'linear-gradient(135deg, #4267d4 0%, #6a8ef0 100%)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" opacity="0.9" />
              <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>
          <h1 className="text-lg font-bold tracking-wide" style={{ color: '#a8bfff' }}>
            LedgerGuard
          </h1>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
          {menuItems.map(({ name, path, icon: Icon }) => {
            const active = isActive(path);
            return (
              <Link
                key={name}
                to={path}
                aria-current={active ? 'page' : undefined}
                className={`sidebar-link flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200${active ? ' sidebar-link-active' : ''}`}
              >
                <Icon size={19} aria-hidden="true" />
                <span className="text-sm font-medium">{name}</span>
                {active && (
                  <span
                    className="ml-auto h-1.5 w-1.5 rounded-full"
                    style={{ background: '#a8bfff' }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3" style={{ borderTop: '1px solid var(--sidebar-border)' }}>
          <button
            onClick={() => navigate('/login')}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-red-400 transition-colors hover:bg-red-400/10"
          >
            <LogOut size={19} aria-hidden="true" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      <nav
        className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-around px-1 py-2 md:hidden"
        style={{
          background: 'var(--sidebar-bg)',
          borderTop: '1px solid var(--sidebar-border)',
        }}
        aria-label="Main navigation"
      >
        {menuItems.map(({ name, path, icon: Icon }) => {
          const active = isActive(path);
          return (
            <Link
              key={name}
              to={path}
              aria-current={active ? 'page' : undefined}
              className="flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-1.5"
              style={{ color: active ? '#8eabff' : 'var(--sidebar-text)' }}
            >
              <Icon size={20} aria-hidden="true" />
              <span className="truncate text-[10px] font-medium">
                {name === 'Billing Ledger' ? 'Billing' : name}
              </span>
            </Link>
          );
        })}
        <button
          onClick={() => navigate('/login')}
          className="flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-red-400"
        >
          <LogOut size={20} aria-hidden="true" />
          <span className="text-[10px] font-medium">Logout</span>
        </button>
      </nav>
    </>
  );
};

export default Sidebar;
