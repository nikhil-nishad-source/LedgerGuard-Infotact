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

  // Naya Logout Handler - Session clear karke login par bhejta hai
  const handleLogout = () => {
    sessionStorage.removeItem('userInfo');
    navigate('/login', { replace: true });
  };

  return (
    <>
      <aside
        className="fixed left-0 top-0 z-20 hidden h-screen w-64 flex-col md:flex"
        style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)' }}
      >
        <div className="flex items-center gap-3 px-5 pb-3 pt-5">
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg"
            style={{ background: '#eaf6ff', border: '1px solid #cfe8fa' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#0ea5e9" />
              <path d="M2 17l10 5 10-5" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M2 12l10 5 10-5" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>
          <div className="leading-tight">
            <h1 className="theme-text text-[15px] font-bold">LedgerGuard</h1>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-blue-600">ENTERPRISE BILLING</p>
          </div>
        </div>

        <p className="theme-muted px-6 pb-2 pt-4 text-[10px] font-semibold tracking-[0.18em]">MAIN MENU</p>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Main navigation">
          {menuItems.map(({ name, path, icon: Icon }) => {
            const active = isActive(path);
            return (
              <Link
                key={name}
                to={path}
                aria-current={active ? 'page' : undefined}
                className={`sidebar-link flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150${active ? ' sidebar-link-active' : ''}`}
              >
                <Icon size={18} aria-hidden="true" />
                <span className="text-[13px] font-semibold">{name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3" style={{ borderTop: '1px solid var(--sidebar-border)' }}>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-red-500 transition-colors hover:bg-red-500/10"
          >
            <LogOut size={18} aria-hidden="true" />
            <span className="text-[13px] font-semibold">Logout</span>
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
              style={{ color: active ? 'var(--sidebar-active-text)' : 'var(--sidebar-text)' }}
            >
              <Icon size={20} aria-hidden="true" />
              <span className="truncate text-[10px] font-medium">
                {name === 'Billing Ledger' ? 'Billing' : name}
              </span>
            </Link>
          );
        })}
        <button
          onClick={handleLogout}
          className="flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-red-500"
        >
          <LogOut size={20} aria-hidden="true" />
          <span className="text-[10px] font-medium">Logout</span>
        </button>
      </nav>
    </>
  );
};

export default Sidebar;