import { Link } from 'react-router-dom'
import { formatCurrency, formatDate } from '../../services/format'
import type { Transaction } from '../../types'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'

interface Props {
  transactions: Transaction[] | undefined
  loading: boolean
}

export function RecentTransactions({ transactions, loading }: Props) {
  const rows = (transactions ?? []).slice(0, 6)

  return (
    <section className="rounded-2xl border bg-white shadow-xs dark:bg-slate-900">
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recent Transactions</h2>
        <Link
          to="/app/transactions"
          className="rounded text-sm font-medium text-indigo-600 hover:text-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-400"
        >
          View all
        </Link>
      </div>

      {loading ? (
        <div className="space-y-2 px-5 pb-5" role="status" aria-label="Loading transactions">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState title="No transactions yet" description="Transactions will appear here as payments come in." />
      ) : (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Recent transactions table">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-y bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
                <th scope="col" className="px-5 py-2.5 font-medium">Transaction</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Customer</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Date</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Method</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Amount</th>
                <th scope="col" className="px-5 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">{t.id}</td>
                  <td className="px-3 py-3 text-slate-600 dark:text-slate-300">{t.customer}</td>
                  <td className="px-3 py-3 text-slate-500 dark:text-slate-400">{formatDate(t.date)}</td>
                  <td className="px-3 py-3 text-slate-500 dark:text-slate-400">{t.method}</td>
                  <td className="px-3 py-3 text-right font-medium text-slate-900 dark:text-slate-100">
                    {formatCurrency(t.amount)}
                  </td>
                  <td className="px-5 py-3">
                    <Badge status={t.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
