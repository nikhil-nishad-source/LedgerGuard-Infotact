import { useEffect, useMemo, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { generateMockEvent, type MockEvent } from '../../data/mockData'
import { useSocket } from '../../hooks/useSocket'
import { useToast } from '../../hooks/useToast'
import { computeKpis, useTenantData, type DashboardContext } from '../../hooks/useTenantData'
import { fetchTenants } from '../../services/api'
import type { InvoiceUpdateEvent, Tenant, TransactionEvent } from '../../types'
import { ErrorState } from '../ui/ErrorState'
import { Spinner } from '../ui/Spinner'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export default function DashboardLayout() {
  const toast = useToast()

  // --- tenants list -------------------------------------------------------
  const [tenantList, setTenantList] = useState<Tenant[]>([])
  const [tenantsError, setTenantsError] = useState<string | null>(null)
  const [tenantsNonce, setTenantsNonce] = useState(0)
  const [tenantId, setTenantId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setTenantsError(null)
    fetchTenants()
      .then((list) => {
        if (cancelled) return
        setTenantList(list)
        setTenantId((prev) => prev ?? list[0]?.id ?? null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setTenantsError(err instanceof Error ? err.message : 'Could not load companies.')
      })
    return () => {
      cancelled = true
    }
  }, [tenantsNonce])

  // --- per-tenant data ----------------------------------------------------
  const { data, loading, error, reload, upsertInvoice, removeInvoice, addTransaction, addActivity } =
    useTenantData(tenantId)

  const dataRef = useRef(data)
  useEffect(() => {
    dataRef.current = data
  })

  // --- real-time ----------------------------------------------------------
  const handleInvoice = (event: InvoiceUpdateEvent, simulated: boolean) => {
    if (event.tenantId !== tenantId) return
    const prefix = simulated ? '[Demo] ' : ''
    upsertInvoice(event.invoice)
    addActivity(event.tenantId, `${prefix}Invoice ${event.invoice.id} is now ${event.invoice.status}`, 'invoice')
    toast.info(`${prefix}Invoice ${event.invoice.id} is now ${event.invoice.status}`)
  }

  const handleTransaction = (event: TransactionEvent, simulated: boolean) => {
    if (event.tenantId !== tenantId) return
    const prefix = simulated ? '[Demo] ' : ''
    addTransaction(event.transaction)
    addActivity(
      event.tenantId,
      `${prefix}Payment ${event.transaction.status.toLowerCase()} from ${event.transaction.customer}`,
      'payment',
    )
    toast.info(`${prefix}New transaction ${event.transaction.id}`)
  }

  const produceMockEvent = (): MockEvent | null =>
    tenantId ? generateMockEvent(tenantId, dataRef.current?.invoices ?? []) : null

  const connection = useSocket({
    tenantId,
    onInvoice: handleInvoice,
    onTransaction: handleTransaction,
    produceMockEvent,
  })

  // --- KPIs ---------------------------------------------------------------
  const computed = useMemo(() => (data ? computeKpis(data) : null), [data])

  // --- layout state -------------------------------------------------------
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const tenant = tenantList.find((t) => t.id === tenantId) ?? null

  const handleTenantChange = (id: string) => {
    setTenantId(id)
    const next = tenantList.find((t) => t.id === id)
    if (next) toast.info(`Switched to ${next.name}`)
  }

  if (!tenant) {
    return (
      <div className="flex h-dvh items-center justify-center p-6">
        {tenantsError ? (
          <div className="w-full max-w-md">
            <ErrorState message={tenantsError} onRetry={() => setTenantsNonce((n) => n + 1)} />
          </div>
        ) : (
          <Spinner label="Loading workspace" className="h-8 w-8" />
        )}
      </div>
    )
  }

  const context: DashboardContext = {
    tenant,
    data,
    loading,
    error,
    reload,
    kpis: computed?.kpis ?? null,
    trends: computed?.trends ?? null,
    connection,
    upsertInvoice,
    removeInvoice,
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar open={mobileOpen} collapsed={collapsed} onClose={() => setMobileOpen(false)} tenant={tenant} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          tenants={tenantList}
          tenant={tenant}
          onTenantChange={handleTenantChange}
          onOpenSidebar={() => setMobileOpen(true)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          activities={data?.activities ?? []}
          connection={connection}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet context={context} />
          </div>
        </main>
      </div>
    </div>
  )
}
