import { useEffect, useState } from 'react';
import axios from 'axios';
import { FileText, Search } from 'lucide-react';

const AdminInvoices = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/admin/invoices`, config);
        setInvoices(data);
        setLoading(false);
      } catch (error) { console.error(error); setLoading(false); }
    };
    fetchInvoices();
  }, [userInfo.token]);

  const filtered = invoices.filter(inv =>
    inv.clientName.toLowerCase().includes(search.toLowerCase()) ||
    inv.tenantId.toLowerCase().includes(search.toLowerCase())
  );

  const avatarPalette = [
    { bg: '#d1fae5', fg: '#047857' },
    { bg: '#ffedd5', fg: '#c2410c' },
    { bg: '#e0e7ff', fg: '#4338ca' },
    { bg: '#cffafe', fg: '#0e7490' },
    { bg: '#f3e8ff', fg: '#7e22ce' },
    { bg: '#fee2e2', fg: '#b91c1c' },
    { bg: '#fce7f3', fg: '#be185d' },
    { bg: '#fef3c7', fg: '#b45309' },
  ];

  const headCell = 'px-4 py-3 text-[10px] font-bold uppercase tracking-wider theme-muted';

  return (
    <div className="mx-auto max-w-6xl">
      <div className="theme-surface rounded-2xl border p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="theme-text text-[17px] font-extrabold">All Invoices (Global)</h2>

          <div
            className="flex w-full items-center gap-2 rounded-lg border px-3 py-2 sm:w-72"
            style={{ background: 'var(--surface-solid)', borderColor: 'var(--border-color)' }}
          >
            <Search size={14} className="theme-muted" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search by client or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="theme-text w-full bg-transparent text-xs outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
          <table className="w-full min-w-[680px] text-left">
            <thead className="theme-table-head border-b">
              <tr>
                <th className={headCell}>Company (Tenant)</th>
                <th className={headCell}>Client</th>
                <th className={headCell}>Amount</th>
                <th className={headCell}>Status</th>
                <th className={headCell}>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="theme-muted px-6 py-10 text-center text-sm">Loading all invoices...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="theme-muted px-6 py-10 text-center text-sm">
                    <FileText size={36} className="mx-auto mb-2 text-gray-400" aria-hidden="true" />
                    No invoices found.
                  </td>
                </tr>
              ) : filtered.map((inv) => {
                const palette = avatarPalette[inv.clientName.charCodeAt(0) % avatarPalette.length] ?? avatarPalette[0];
                return (
                  <tr key={`${inv.tenantId}-${inv._id}`} className="theme-table-row border-b last:border-b-0">
                    <td className="theme-text px-4 py-2.5 text-xs font-bold">{inv.tenantId}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                          style={{ background: palette.bg, color: palette.fg }}
                        >
                          {inv.clientName.charAt(0).toUpperCase()}
                        </span>
                        <div className="leading-tight">
                          <p className="theme-text text-xs font-bold">{inv.clientName}</p>
                          <p className="theme-muted text-[9px] font-semibold uppercase tracking-wide">
                            INV_{inv._id.slice(-6)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="theme-text px-4 py-2.5 text-xs font-bold">${inv.amount.toFixed(2)}</td>
                    <td className="px-4 py-2.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        inv.status === 'paid' ? 'invoice-status-paid' : 'invoice-status-pending'
                      }`}>
                        {inv.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="theme-muted px-4 py-2.5 text-xs">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminInvoices;