import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';
import { AlertCircle, CheckCircle, FileText, Plus, Trash2 } from 'lucide-react';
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
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}') as UserInfo;
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [clientName, setClientName] = useState('');
  const [amount, setAmount] = useState('');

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
        `http://localhost:5000/api/billing?page=${page}&limit=10`,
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

    const socket = io('http://localhost:5000', {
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
        'http://localhost:5000/api/billing',
        {
          clientName,
          amount: Number(amount),
          idempotencyKey: crypto.randomUUID(),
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
      await axios.put(`http://localhost:5000/api/billing/${id}`, { status: 'paid' }, config);
      await fetchInvoices(currentPage);
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`http://localhost:5000/api/billing/${id}`, config);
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

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="theme-text text-2xl font-bold">Billing Ledger</h2>
          <p className="theme-muted">Manage your transactions and invoices.</p>
        </div>
        <button
          onClick={() => { setIsModalOpen(true); setErrorMsg(''); }}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
        >
          <Plus size={18} aria-hidden="true" />
          <span>Create Invoice</span>
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-4 sm:flex-row">
        <input
          type="text"
          placeholder="Search by client name..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="theme-input w-full rounded-lg border px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 sm:w-72"
        />
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="theme-input rounded-lg border px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid Only</option>
          <option value="pending">Pending Only</option>
        </select>
      </div>

      <div className="theme-surface overflow-x-auto rounded-xl border shadow-sm">
        <table className="w-full min-w-[640px] text-left">
          <thead className="theme-table-head border-b">
            <tr>
              <th className="theme-muted px-6 py-4 text-sm font-semibold">Client Name</th>
              <th className="theme-muted px-6 py-4 text-sm font-semibold">Amount</th>
              <th className="theme-muted px-6 py-4 text-sm font-semibold">Status</th>
              <th className="theme-muted px-6 py-4 text-sm font-semibold">Date</th>
              <th className="theme-muted px-6 py-4 text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={5} className="theme-muted px-6 py-10 text-center">
                  <FileText size={40} className="mx-auto mb-2 text-gray-400" aria-hidden="true" />
                  No invoices found.
                </td>
              </tr>
            ) : filteredInvoices.map((invoice) => (
              <tr key={invoice._id} className="theme-table-row border-b">
                <td className="theme-text px-6 py-4 font-medium">{invoice.clientName}</td>
                <td className="theme-muted px-6 py-4">${invoice.amount.toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    invoice.status === 'paid' ? 'invoice-status-paid' : 'invoice-status-pending'
                  }`}>
                    {invoice.status.toUpperCase()}
                  </span>
                </td>
                <td className="theme-muted px-6 py-4 text-sm">
                  {new Date(invoice.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {invoice.status === 'pending' ? (
                      <button
                        onClick={() => handleMarkAsPaid(invoice._id)}
                        className="flex items-center gap-1 rounded-lg bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 transition-colors hover:bg-green-200"
                      >
                        <CheckCircle size={14} aria-hidden="true" />
                        Mark as Paid
                      </button>
                    ) : (
                      <span className="theme-muted text-xs">Completed</span>
                    )}
                    <button
                      onClick={() => handleDeleteInvoice(invoice._id)}
                      className="rounded-lg p-1.5 text-red-500 transition-colors hover:bg-red-50"
                      title="Delete Invoice"
                      aria-label={`Delete invoice for ${invoice.clientName}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination & Performance Indicators */}
      <div className="theme-surface flex flex-col items-center justify-between gap-4 rounded-xl border px-6 py-4 sm:flex-row">
        <div className="theme-muted flex flex-wrap items-center gap-3 text-sm">
          <span>
            Showing <span className="font-semibold">{invoices.length}</span> of{' '}
            <span className="font-semibold">{totalInvoices}</span> invoices
          </span>
          
          {queryTime && (
            <span className="text-xs text-gray-400">
              DB Query Time: <span className="font-semibold text-green-600">{queryTime} ms</span>
            </span>
          )}
          
          {cacheStatus && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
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
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              currentPage === 1
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
            }`}
          >
            Previous
          </button>
          <span className="theme-muted text-sm">
            Page <span className="font-semibold">{currentPage}</span> of{' '}
            <span className="font-semibold">{totalPages}</span>
          </span>
          <button
            onClick={() => fetchInvoices(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              currentPage === totalPages || totalPages === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            Next
          </button>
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