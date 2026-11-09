import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const DashboardLayout = () => {
  return (
    <div
      className="min-h-screen flex"
      style={{
        backgroundImage: `
          linear-gradient(rgba(99,131,220,0.07) 1px, transparent 1px),
          linear-gradient(90deg, rgba(99,131,220,0.07) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        backgroundColor: '#f0f4ff',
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
