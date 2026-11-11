
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react'
import { Skeleton } from '../ui/Skeleton'

type Tone = 'indigo' | 'emerald' | 'amber' | 'sky'

const tones: Record<Tone, string> = {
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
}

interface Props {
  title: string
  value: string
  trend: number
  caption: string
  icon: LucideIcon
  tone: Tone
  loading: boolean
  /** When true, a falling number is shown as good news (e.g. pending payments). */
  goodWhenDown?: boolean
}

const card = 'min-h-[136px] rounded-2xl border bg-white p-5 shadow-xs dark:bg-slate-900'

export function KpiCard({ title, value, trend, caption, icon: Icon, tone, loading, goodWhenDown = false }: Props) {
  if (loading) {
    return (
      <div className={card} role="status" aria-label={`Loading ${title}`}>
        <div className="flex items-start justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 w-10 rounded-xl" />
        </div>
        <Skeleton className="mt-4 h-8 w-32" />
        <Skeleton className="mt-4 h-4 w-40" />
      </div>
    )
  }

  const up = trend >= 0
  const good = goodWhenDown ? !up : up
  const TrendIcon = up ? ArrowUpRight : ArrowDownRight

  return (
    <div className={card}>
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">{value}</p>
      <div className="mt-3 flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium ${
            good
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
              : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300'
          }`}
        >
          <TrendIcon className="h-3 w-3" aria-hidden />
          {Math.abs(trend)}%
        </span>
        <span className="text-slate-500 dark:text-slate-400">{caption}</span>
      </div>
    </div>
  )
}
