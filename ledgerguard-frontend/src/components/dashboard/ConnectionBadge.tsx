import type { ConnectionState } from '../../types'

const config: Record<ConnectionState, { label: string; title: string; wrap: string; dot: string }> = {
  connected: {
    label: 'Live',
    title: 'Connected to the real-time server',
    wrap: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  connecting: {
    label: 'Reconnecting…',
    title: 'Trying to reach the real-time server',
    wrap: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    dot: 'bg-amber-500 animate-pulse',
  },
  disconnected: {
    label: 'Offline',
    title: 'Real-time server unreachable - data may be stale. Reconnecting automatically.',
    wrap: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
    dot: 'bg-red-500',
  },
  mock: {
    label: 'Demo mode',
    title: 'Mock data with SIMULATED updates - these are not events from a server.',
    wrap: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300',
    dot: 'bg-indigo-500 animate-pulse',
  },
}

export function ConnectionBadge({ state }: { state: ConnectionState }) {
  const c = config[state]
  return (
    <span
      title={c.title}
      role="status"
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${c.wrap}`}
    >
      <span className={`h-2 w-2 rounded-full ${c.dot}`} aria-hidden />
      <span className="hidden sm:inline">{c.label}</span>
      <span className="sr-only sm:hidden">{c.label}</span>
    </span>
  )
}
