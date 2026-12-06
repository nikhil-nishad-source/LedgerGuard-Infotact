import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, LayoutDashboard, Receipt, BarChart3, LogOut, Moon, Sun, Building2 } from 'lucide-react';
import useTheme from '../context/useTheme';

const SuperAdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const menuItems = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Companies', path: '/admin/companies', icon: Building2 },
    { name: 'All Invoices', path: '/admin/invoices', icon: Receipt },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  ];

  const isActive = (path: string) =>
    location.pathname === path ||
    (path !== '/admin' && location.pathname.startsWith(`${path}/`));

  const handleLogout = () => {
    sessionStorage.removeItem('userInfo');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--app-bg)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="fixed left-0 top-0 z-20 hidden h-screen w-64 flex-col md:flex"
        style={{
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--sidebar-border)',
        }}
      >
        <div className="flex items-center gap-3 px-5 pb-3 pt-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100">
            <ShieldAlert size={20} className="text-purple-600" />
          </div>
          <div>
            <h1 className="theme-text text-sm font-bold">LedgerGuard</h1>
            <p className="text-[10px] font-bold tracking-[0.16em] text-purple-600">SUPER ADMIN</p>
          </div>
        </div>

        <p className="theme-muted px-6 pb-2 pt-4 text-[10px] font-bold tracking-[0.18em]">
          CONTROL PANEL
        </p>

        <nav className="flex-1 space-y-1 px-3">
          {menuItems.map(({ name, path, icon: Icon }) => {
            const active = isActive(path);
            return (
              <Link
                key={name}
                to={path}
                className={`sidebar-link flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                  active ? 'sidebar-link-active' : ''
                }`}
              >
                <Icon size={18} />
                <span className="text-[13px] font-semibold">{name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3" style={{ borderTop: '1px solid var(--sidebar-border)' }}>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-red-500 transition-colors hover:bg-red-500/10"
          >
            <LogOut size={18} />
            <span className="text-[13px] font-semibold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64">
        <header
          className="sticky top-0 z-10 flex h-[68px] items-center justify-between px-4 sm:px-6 lg:px-8"
          style={{
            background: 'var(--surface-solid)',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <h2 className="theme-text text-lg font-bold">Super Admin Dashboard</h2>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg p-2 hover:bg-blue-500/10"
            style={{ color: 'var(--text-secondary)' }}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
          </button>
        </header>
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;