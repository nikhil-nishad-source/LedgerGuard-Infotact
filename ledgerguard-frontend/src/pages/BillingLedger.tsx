import { useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, FileText, AlertCircle, CheckCircle, Trash2 } from 'lucide-react';

const BillingLedger = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalInvoices, setTotalInvoices] = useState(0);
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const [invoices, setInvoices] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Search & Filter States
    const [searchParams] = useSearchParams();
    const initialSearch = searchParams.get('search') || '';
    const [searchTerm, setSearchTerm] = useState(initialSearch);
    const [statusFilter, setStatusFilter] = useState('all');

    const [clientName, setClientName] = useState('');
    const [amount, setAmount] = useState('');

    const fetchInvoices = async (page = 1) => {
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await axios.get(
                `http://localhost:5000/api/billing?page=${page}&limit=10`,
                config
            );
            setInvoices(data.invoices);
            setCurrentPage(data.pagination.currentPage);
            setTotalPages(data.pagination.totalPages);
            setTotalInvoices(data.pagination.totalInvoices);
        } catch (error) {
            console.error('Error fetching invoices', error);
        }
    };

    useEffect(() => {
        fetchInvoices(1); // Start with page 1

        const socket = io('http://localhost:5000', {
            auth: {
                token: userInfo.token
            }
        });

        socket.on('invoice_created', (newInvoice) => {
            console.log('Real-time update received:', newInvoice);
            fetchInvoices(currentPage);
        });

        socket.on('invoice_deleted', (deletedId) => {
            console.log('Invoice deleted real-time:', deletedId);
            fetchInvoices(currentPage);
        });

        return () => {
            socket.disconnect();
        };
    }, [userInfo.token]);

    const handleCreateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setIsSubmitting(true);

        const idempotencyKey = crypto.randomUUID();

        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.post('http://localhost:5000/api/billing', {
                clientName,
                amount: Number(amount),
                idempotencyKey
            }, config);

            setIsModalOpen(false);
            setClientName('');
            setAmount('');
            fetchInvoices(1); // Naya invoice banne ke baad page 1 par jao
        } catch (error: any) {
            if (error.response && error.response.status === 409) {
                setErrorMsg(error.response.data.message);
            } else {
                setErrorMsg('Failed to connect. Please check internet.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleMarkAsPaid = async (id: string) => {
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.put(`http://localhost:5000/api/billing/${id}`, { status: 'paid' }, config);
            fetchInvoices(currentPage); // Current page par hi raho
        } catch (error) {
            console.error('Error updating status', error);
        }
    };

    const handleDeleteInvoice = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this invoice?')) return;
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.delete(`http://localhost:5000/api/billing/${id}`, config);
            fetchInvoices(currentPage); // Current page par hi raho
        } catch (error) {
            console.error('Error deleting invoice', error);
        }
    };

    // Filter Logic (Client-side filters on current page data)
    const filteredInvoices = invoices.filter((inv) => {
        const matchesSearch = inv.clientName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Billing Ledger</h2>
                    <p className="text-gray-500">Manage your transactions and invoices.</p>
                </div>
                <button
                    onClick={() => { setIsModalOpen(true); setErrorMsg(''); }}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all"
                >
                    <Plus size={18} />
                    Create Invoice
                </button>
            </div>

            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <input
                    type="text"
                    placeholder="Search by client name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-72 text-sm"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                >
                    <option value="all">All Statuses</option>
                    <option value="paid">Paid Only</option>
                    <option value="pending">Pending Only</option>
                </select>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Client Name</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Amount</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredInvoices.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                                    <FileText size={40} className="mx-auto text-gray-300 mb-2" />
                                    No invoices found.
                                </td>
                            </tr>
                        ) : (
                            filteredInvoices.map((inv) => (
                                <tr key={inv._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-800">{inv.clientName}</td>
                                    <td className="px-6 py-4 text-gray-600">${inv.amount.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${inv.status === 'paid'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-amber-100 text-amber-700'
                                            }`}>
                                            {inv.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-sm">
                                        {new Date(inv.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {inv.status === 'pending' ? (
                                                <button
                                                    onClick={() => handleMarkAsPaid(inv._id)}
                                                    className="flex items-center gap-1 bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1 rounded-lg text-xs font-semibold transition-all"
                                                >
                                                    <CheckCircle size={14} />
                                                    Mark as Paid
                                                </button>
                                            ) : (
                                                <span className="text-xs text-gray-400">Completed</span>
                                            )}

                                            <button
                                                onClick={() => handleDeleteInvoice(inv._id)}
                                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                title="Delete Invoice"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {/* Pagination Controls */}
                <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 border-t border-gray-200 bg-gray-50 gap-4">
                    <div className="text-sm text-gray-600">
                        Showing <span className="font-semibold">{invoices.length}</span> of{' '}
                        <span className="font-semibold">{totalInvoices}</span> invoices
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fetchInvoices(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${currentPage === 1
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            Previous
                        </button>
                        <span className="text-sm text-gray-600">
                            Page <span className="font-semibold">{currentPage}</span> of{' '}
                            <span className="font-semibold">{totalPages}</span>
                        </span>
                        <button
                            onClick={() => fetchInvoices(currentPage + 1)}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${currentPage === totalPages || totalPages === 0
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Create New Invoice</h3>

                        {errorMsg && (
                            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg flex items-start gap-2 text-sm">
                                <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
                                <p>{errorMsg}</p>
                            </div>
                        )}

                        <form onSubmit={handleCreateInvoice} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
                                <input
                                    type="text"
                                    required
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
                                <input
                                    type="number"
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={`px-4 py-2 text-white rounded-lg ${isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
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