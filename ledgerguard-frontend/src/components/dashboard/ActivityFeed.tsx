
import { CreditCard, FileText, ShieldAlert, UserPlus, type LucideIcon } from 'lucide-react'
import type { Activity } from '../../types'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'

const icons: Record<Activity['type'], { icon: LucideIcon; cls: string }> = {
  invoice: { icon: FileText, cls: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300' },
  payment: { icon: CreditCard, cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300' },
  customer: { icon: UserPlus, cls: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300' },
  security: { icon: ShieldAlert, cls: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300' },
}

interface Props {
  activities: Activity[] | undefined
  loading: boolean
  className?: string
}

export function ActivityFeed({ activities, loading, className = '' }: Props) {
  const items = (activities ?? []).slice(0, 7)

  return (
    <section className={`rounded-2xl border bg-white p-5 shadow-xs dark:bg-slate-900 ${className}`}>
      <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Recent Activity</h2>
      <div className="h-72 overflow-y-auto pr-1">
        {loading ? (
          <div className="space-y-4" role="status" aria-label="Loading activity">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState title="No recent activity" />
        ) : (
          <ul className="space-y-4">
            {items.map((a) => {
              const { icon: Icon, cls } = icons[a.type]
              return (
                <li key={a.id} className="flex gap-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cls}`}>
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-700 dark:text-slate-200">{a.message}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{a.time}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
