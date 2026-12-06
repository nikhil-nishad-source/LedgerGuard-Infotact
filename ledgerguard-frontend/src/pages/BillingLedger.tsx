import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';
import { AlertCircle, CheckCircle, FileText, Plus, Search, Trash2 } from 'lucide-react';
import type { BillingInvoice, UserInfo } from '../types/billing';

interface InvoiceApiError {
  message?: string;
  rollbackStatus?: string;
}

interface PaginationData {
  currentPage: number;
  totalPages: number;
  totalInvoices: number;
  limit: number;
}

const BillingLedger = () => {
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}') as UserInfo;
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [clientName, setClientName] = useState('');
  const [amount, setAmount] = useState('');
  const [currentIdempotencyKey, setCurrentIdempotencyKey] = useState('');

  // Pagination & Performance States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalInvoices, setTotalInvoices] = useState(0);
  const [queryTime, setQueryTime] = useState<string>('');
  const [cacheStatus, setCacheStatus] = useState<string>('');

  const fetchInvoices = async (page = 1) => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/billing?page=${page}&limit=10`,
        config
      );
      const { data } = response;
      setInvoices(data.invoices);
      const pagination: PaginationData = data.pagination;
      setCurrentPage(pagination.currentPage);
      setTotalPages(pagination.totalPages);
      setTotalInvoices(pagination.totalInvoices);

      const qTime = response.headers['x-db-query-time-ms'];
      const cache = response.headers['x-cache'];
      
      if (cache) setCacheStatus(cache);
      if (qTime) setQueryTime(qTime);
      else setQueryTime('');
    } catch (error) {
      console.error('Error fetching invoices', error);
    }
  };

  useEffect(() => {
    void fetchInvoices(1);

    const socket = io(`${import.meta.env.VITE_API_URL}`, {
      auth: { token: userInfo.token },
    });
    socket.on('invoice_created', () => fetchInvoices(currentPage));
    socket.on('invoice_deleted', () => fetchInvoices(currentPage));
    socket.on('invoice_updated', () => fetchInvoices(currentPage));

    return () => {
      socket.disconnect();
    };
  }, [userInfo.token]);

  const handleCreateInvoice = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/billing`,
        {
          clientName,
          amount: Number(amount),
          idempotencyKey: currentIdempotencyKey,
        },
        config
      );
      setIsModalOpen(false);
      setClientName('');
      setAmount('');
      await fetchInvoices(1);
    } catch (error) {
      const response = axios.isAxiosError<InvoiceApiError>(error) ? error.response : undefined;
      if (response?.status === 409) {
        setErrorMsg(response.data.message || 'This request was already processed.');
      } else if (response?.data.rollbackStatus) {
        const rollbackMessage = response.data.rollbackStatus === 'ROLLED_BACK'
          ? 'Data Rolled Back Successfully'
          : 'Rollback Not Confirmed';
        setErrorMsg(`${response.data.message || 'Invoice creation failed'} | Status: ${rollbackMessage}`);
      } else {
        setErrorMsg('Failed to connect. Please check your connection and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkAsPaid = async (id: string) => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.put(`${import.meta.env.VITE_API_URL}/api/billing/${id}`, { status: 'paid' }, config);
      await fetchInvoices(currentPage);
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/billing/${id}`, config);
      await fetchInvoices(currentPage);
    } catch (error) {
      console.error('Error deleting invoice', error);
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch = invoice.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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

  const statusTabs = [
    { key: 'all', label: 'All', count: invoices.length },
    { key: 'paid', label: 'Paid', count: invoices.filter((i) => i.status === 'paid').length },
    { key: 'pending', label: 'Pending', count: invoices.filter((i) => i.status !== 'paid').length },
  ];

  const headCell = 'px-4 py-3 text-[10px] font-bold uppercase tracking-wider theme-muted';

  return (
    <div className="mx-auto max-w-6xl">
      <div className="theme-surface rounded-2xl border p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="theme-text text-[17px] font-extrabold">Billing Ledger</h2>

          <div
            className="flex w-full items-center gap-2 rounded-lg border px-3 py-2 sm:w-72"
            style={{ background: 'var(--surface-solid)', borderColor: 'var(--border-color)' }}
          >
            <Search size={14} className="theme-muted" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search by client name..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="theme-text w-full bg-transparent text-xs outline-none"
            />
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-3">
            <div
              className="flex items-center gap-1 rounded-lg border p-1"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border-color)' }}
              role="group"
              aria-label="Filter by status"
            >
              {statusTabs.map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
                      active ? 'border border-blue-200 bg-blue-50 text-blue-700' : 'theme-muted border border-transparent'
                    }`}
                  >
                    {tab.label}
                    <span
                      className="rounded-full px-1.5 text-[10px]"
                      style={{ background: active ? '#dbeafe' : 'var(--border-color)' }}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                setIsModalOpen(true);
                setErrorMsg('');
                setCurrentIdempotencyKey(crypto.randomUUID());
              }}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <Plus size={14} aria-hidden="true" />
              <span>Create Invoice</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
          <table className="w-full min-w-[680px] text-left">
            <thead className="theme-table-head border-b">
              <tr>
                <th className={headCell}>Client</th>
                <th className={headCell}>Amount</th>
                <th className={headCell}>Status</th>
                <th className={headCell}>Date</th>
                <th className={`${headCell} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="theme-muted px-6 py-10 text-center text-sm">
                    <FileText size={36} className="mx-auto mb-2 text-gray-400" aria-hidden="true" />
                    No invoices found.
                  </td>
                </tr>
              ) : filteredInvoices.map((invoice) => {
                const palette = avatarPalette[invoice.clientName.charCodeAt(0) % avatarPalette.length] ?? avatarPalette[0];
                return (
                  <tr key={invoice._id} className="theme-table-row border-b last:border-b-0">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                          style={{ background: palette.bg, color: palette.fg }}
                        >
                          {invoice.clientName.charAt(0).toUpperCase()}
                        </span>
                        <div className="leading-tight">
                          <p className="theme-text text-xs font-bold">{invoice.clientName}</p>
                          <p className="theme-muted text-[9px] font-semibold uppercase tracking-wide">
                            INV_{invoice._id.slice(-6)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="theme-text px-4 py-2.5 text-xs font-bold">${invoice.amount.toFixed(2)}</td>
                    <td className="px-4 py-2.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        invoice.status === 'paid' ? 'invoice-status-paid' : 'invoice-status-pending'
                      }`}>
                        {invoice.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="theme-muted px-4 py-2.5 text-xs">
                      {new Date(invoice.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-2">
                        {invoice.status === 'pending' ? (
                          <button
                            onClick={() => handleMarkAsPaid(invoice._id)}
                            className="flex items-center gap-1 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700 transition-colors hover:bg-green-100"
                          >
                            <CheckCircle size={12} aria-hidden="true" />
                            Mark as Paid
                          </button>
                        ) : (
                          <span className="theme-muted text-[11px]">Completed</span>
                        )}
                        <button
                          onClick={() => handleDeleteInvoice(invoice._id)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 transition-colors hover:bg-red-100"
                          title="Delete Invoice"
                          aria-label={`Delete invoice for ${invoice.clientName}`}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination & Performance Indicators */}
        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="theme-muted flex flex-wrap items-center gap-3 text-xs">
            <span>
              Showing <span className="font-semibold">{invoices.length}</span> of{' '}
              <span className="font-semibold">{totalInvoices}</span> invoices
            </span>

            {queryTime && (
              <span className="text-[11px] text-gray-400">
                DB Query Time: <span className="font-semibold text-green-600">{queryTime} ms</span>
              </span>
            )}

            {cacheStatus && (
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                cacheStatus === 'HIT'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-orange-100 text-orange-600'
              }`}>
                Cache: {cacheStatus}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchInvoices(currentPage - 1)}
              disabled={currentPage === 1}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                currentPage === 1
                  ? 'cursor-not-allowed bg-gray-200 text-gray-400'
                  : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Previous
            </button>
            <span className="theme-muted text-xs">
              Page <span className="font-semibold">{currentPage}</span> of{' '}
              <span className="font-semibold">{totalPages}</span>
            </span>
            <button
              onClick={() => fetchInvoices(currentPage + 1)}
              disabled={currentPage === totalPages || totalPages === 0}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                currentPage === totalPages || totalPages === 0
                  ? 'cursor-not-allowed bg-gray-200 text-gray-400'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="theme-surface w-full max-w-md rounded-xl border p-6 shadow-2xl">
            <h3 className="theme-text mb-4 text-xl font-bold">Create New Invoice</h3>

            {errorMsg && (
              <div className="theme-error mb-4 flex items-start gap-2 rounded-lg border p-3 text-sm">
                <AlertCircle size={18} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Transaction Status</p>
                  <p>{errorMsg}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div>
                <label className="theme-text mb-1 block text-sm font-medium" htmlFor="invoice-client-name">
                  Client Name
                </label>
                <input
                  id="invoice-client-name"
                  type="text"
                  required
                  value={clientName}
                  onChange={(event) => setClientName(event.target.value)}
                  className="theme-input w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="theme-text mb-1 block text-sm font-medium" htmlFor="invoice-amount">
                  Amount ($)
                </label>
                <input
                  id="invoice-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className="theme-input w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="theme-muted rounded-lg px-4 py-2 hover:bg-blue-500/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`rounded-lg px-4 py-2 text-white ${
                    isSubmitting ? 'cursor-not-allowed bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isSubmitting ? 'Saving...' : 'Save Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingLedger;