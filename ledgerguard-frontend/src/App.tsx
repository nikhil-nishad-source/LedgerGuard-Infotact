import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Register from './pages/Register';
import Login from './pages/Login';
import ImpersonateLogin from './pages/ImpersonateLogin';
import SuperAdminLayout from './components/SuperAdminLayout';
import AdminOverview from './pages/AdminOverview';
import AdminInvoices from './pages/AdminInvoices';
import AdminAnalytics from './pages/AdminAnalytics';
import DashboardLayout from './components/DashboardLayout';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import BillingLedger from './pages/BillingLedger';
import Analytics from './pages/Analytics';
import ThemeProvider from './context/ThemeProvider';
import AdminCompanies from './pages/AdminCompanies';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/impersonate-login" element={<ImpersonateLogin />} />

          {/* Admin Routes (Protected + SuperAdmin Only) */}
          <Route element={<ProtectedRoute requireSuperAdmin={true} />}>
            <Route path="/admin" element={<SuperAdminLayout />}>
              <Route index element={<AdminOverview />} />
              <Route path="companies" element={<AdminCompanies />} />
              <Route path="invoices" element={<AdminInvoices />} />
              <Route path="analytics" element={<AdminAnalytics />} />
            </Route>
          </Route>

          {/* User Dashboard Routes (Protected) */}
          <Route element={<ProtectedRoute requireSuperAdmin={false} />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="billing" element={<BillingLedger />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings" element={<div className="text-xl font-bold">Settings Coming Soon</div>} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;