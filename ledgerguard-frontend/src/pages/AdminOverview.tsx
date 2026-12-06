import { useEffect, useState } from 'react';
import axios from 'axios';
import { Building2, FileText, DollarSign, Clock, ShieldCheck } from 'lucide-react';

const AdminOverview = () => {
  const [stats, setStats] = useState<any>(null);
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/admin/overview`, config);
        setStats(data);
      } catch (error) { console.error(error); }
    };
    fetchStats();
  }, []);

  if (!stats) return (
    <div className="theme-muted flex h-64 items-center justify-center" role="status">
      Loading platform stats...
    </div>
  );

  const cards = [
    { label: 'Total Companies', value: stats.totalTenants, icon: Building2, color: 'blue' },
    { label: 'Total Invoices', value: stats.totalInvoices, icon: FileText, color: 'purple' },
    { label: 'Total Revenue', value: `$${stats.paidRevenue.toFixed(2)}`, icon: DollarSign, color: 'green' },
    { label: 'Pending Amount', value: `$${stats.pendingAmount.toFixed(2)}`, icon: Clock, color: 'amber' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <section
        className="flex items-center gap-4 rounded-xl px-4 py-4 sm:px-5"
        style={{
          background: 'linear-gradient(90deg, #1e40af 0%, #2b4bd6 55%, #1e3fc4 100%)',
          boxShadow: '0 6px 20px rgba(30,64,175,0.22)',
        }}
      >
        <span
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-white"
          style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.25)' }}
        >
          <ShieldCheck size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-bold text-white sm:text-[17px]">Platform Overview</h2>
          <p className="mt-0.5 text-[11px]" style={{ color: '#c7d6ff' }}>
            Global stats across all registered companies.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="kpi-card rounded-xl px-5 py-5">
              <div className={`flex items-center gap-2 text-${c.color}-600`}>
                <Icon size={16} aria-hidden="true" />
                <p className="text-[11px] font-bold uppercase tracking-wider">{c.label}</p>
              </div>
              <p className="theme-text mt-2 text-2xl font-bold">{c.value}</p>
            </div>
          );
        })}
      </div>

      <section className="kpi-card rounded-xl px-5 py-5">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-blue-600">System Health</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <p className="theme-text text-base font-bold">
            Paid Invoices: <span className="text-blue-600">{stats.paidInvoices}</span>
          </p>
          <p className="theme-text text-base font-bold">
            Pending Invoices: <span className="text-blue-600">{stats.pendingInvoices}</span>
          </p>
          <p className="theme-text text-base font-bold">
            Total Revenue: <span className="text-green-600">${stats.totalRevenue.toFixed(2)}</span>
          </p>
          <p className="theme-text text-base font-bold">
            Active Tenants: <span className="text-blue-600">{stats.totalTenants}</span>
          </p>
        </div>
      </section>
    </div>
  );
};

export default AdminOverview;