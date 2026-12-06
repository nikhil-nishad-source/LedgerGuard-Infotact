import { useEffect, useState } from 'react';
import axios from 'axios';
import { Building2, LogIn, Trash2, Calendar, Mail, User, Search, RefreshCw } from 'lucide-react';

interface Tenant {
  _id: string;
  adminName: string;
  email: string;
  createdAt: string;
}

const AdminCompanies = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/admin/tenants`, config);
      setTenants(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tenants', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleDelete = async (tenantId: string) => {
    if (!window.confirm(`Are you sure you want to delete '${tenantId}'? This will drop the entire database!`)) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/admin/tenants/${tenantId}`, config);
      fetchTenants();
    } catch (error) {
      console.error('Error deleting tenant', error);
      alert('Failed to delete. Please try again.');
    }
  };

  const handleImpersonate = async (tenantId: string) => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/admin/impersonate`,
        { tenantId },
        config
      );

      // LOCALSTORAGE use karo (sessionStorage nahi) — taaki naye tab me available ho
      localStorage.setItem('tempImpersonate', JSON.stringify(data));
      window.open('/impersonate-login', '_blank');
    } catch (error) {
      console.error('Error impersonating tenant', error);
      alert('Failed to login as tenant. Please try again.');
    }
  };

  const filtered = tenants.filter(t =>
    t._id.toLowerCase().includes(search.toLowerCase()) ||
    t.adminName?.toLowerCase().includes(search.toLowerCase()) ||
    t.email?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {/* Header */}
      <section
        className="relative flex flex-col gap-4 overflow-hidden rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        style={{
          background: 'linear-gradient(90deg, #1e40af 0%, #2b4bd6 55%, #1e3fc4 100%)',
          boxShadow: '0 10px 30px rgba(30,64,175,0.25)',
        }}
      >
        <span className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative flex min-w-0 items-center gap-4">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white">
            <Building2 size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-white sm:text-xl">All Companies</h1>
            <p className="mt-0.5 text-xs text-blue-100">Manage all registered companies on the platform.</p>
          </div>
        </div>
        <button
          onClick={fetchTenants}
          className="relative flex w-full items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25 sm:w-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
        </button>
      </section>

      {/* Search & Stats */}
      <div className="theme-surface flex flex-col gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div
          className="flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 focus-within:ring-2 focus-within:ring-blue-500 sm:max-w-md"
          style={{ background: 'var(--surface-solid)', borderColor: 'var(--border-color)' }}
        >
          <Search size={15} className="theme-muted flex-shrink-0" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by company, admin name, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="theme-text w-full min-w-0 bg-transparent text-xs outline-none"
          />
        </div>
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="theme-muted text-[11px] font-bold uppercase tracking-wider">Total Companies</p>
          <p className="text-2xl font-extrabold text-blue-600">{tenants.length}</p>
        </div>
      </div>

      {/* Companies Grid */}
      {loading ? (
        <div className="theme-surface rounded-2xl border p-10 text-center" role="status">
          <RefreshCw size={28} className="mx-auto animate-spin text-blue-600" aria-hidden="true" />
          <p className="theme-muted mt-3 text-sm">Loading companies...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="theme-surface rounded-2xl border p-10 text-center">
          <Building2 size={40} className="mx-auto mb-3 text-gray-400" aria-hidden="true" />
          <p className="theme-text font-bold">No companies found</p>
          <p className="theme-muted mt-1 text-sm">
            {search ? 'Try a different search term.' : 'Companies will appear here once they register.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tenant) => (
            <div
              key={tenant._id}
              className="theme-surface flex min-w-0 flex-col rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-5"
            >
              {/* Company Header */}
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-800 text-lg font-bold text-white shadow-md">
                  {tenant._id.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="theme-text truncate text-sm font-extrabold capitalize" title={tenant._id}>{tenant._id}</h3>
                  <p className="theme-muted text-[10px] font-semibold uppercase tracking-wider">Company ID</p>
                </div>
              </div>

              {/* Details */}
              <div className="mb-4 mt-4 space-y-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <User size={14} className="flex-shrink-0 text-blue-600" aria-hidden="true" />
                  <p className="theme-text truncate text-xs font-semibold">{tenant.adminName || 'N/A'}</p>
                </div>
                <div className="flex min-w-0 items-center gap-2.5">
                  <Mail size={14} className="flex-shrink-0 text-blue-600" aria-hidden="true" />
                  <p className="theme-muted truncate text-xs" title={tenant.email}>{tenant.email || 'N/A'}</p>
                </div>
                <div className="flex min-w-0 items-center gap-2.5">
                  <Calendar size={14} className="flex-shrink-0 text-blue-600" aria-hidden="true" />
                  <p className="theme-muted text-xs">Created on {formatDate(tenant.createdAt)}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-auto flex gap-2 border-t pt-4" style={{ borderColor: 'var(--border-color)' }}>
                <button
                  onClick={() => handleImpersonate(tenant._id)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <LogIn size={14} aria-hidden="true" /> Login As
                </button>
                <button
                  onClick={() => handleDelete(tenant._id)}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 transition-colors hover:bg-red-100"
                  title="Delete Company"
                  aria-label={`Delete ${tenant._id}`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCompanies;