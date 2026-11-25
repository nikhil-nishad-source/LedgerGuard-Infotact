import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const DashboardLayout = () => {
  return (
    <div
      className="min-h-screen flex"
      style={{
        backgroundImage: `
        linear-gradient(var(--grid-color) 1px, transparent 1px),
        linear-gradient(90deg, var(--grid-color) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
      backgroundColor: 'var(--app-bg)',
      }}
    >
      <Sidebar />

      {/* Main content — offset for sidebar on md+, bottom nav on mobile */}
      <div className="flex-1 md:ml-64 pb-20 md:pb-0">
        <Navbar />
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
