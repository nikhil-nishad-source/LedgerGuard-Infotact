const AuthPromo = () => (
  <div className="auth-right">
    <span className="auth-pill" style={{ background: '#fff', color: '#0369a1' }}>
      LedgerGuard Billing
    </span>

    <h2 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight" style={{ color: '#0f172a' }}>
      Your entire ledger.
      <br />
      <span style={{ color: '#0284c7' }}>One powerful dashboard.</span>
    </h2>
    <p className="mt-3 max-w-md text-sm" style={{ color: '#475569' }}>
      Manage invoices, track payments, and monitor billing analytics in real time.
    </p>

    <div
      className="mx-auto mt-10 flex w-full max-w-md overflow-hidden rounded-2xl bg-white"
      style={{ boxShadow: '0 16px 40px rgba(14,116,190,0.18)' }}
    >
      <div className="w-28 space-y-3 p-4" style={{ background: '#f1f7fd' }}>
        <div className="flex items-center gap-2">
          <span className="h-6 w-6 rounded-md" style={{ background: '#0ea5e9' }} />
          <span className="text-xs font-bold">Ledger</span>
        </div>
        {['Overview', 'Billing', 'Analytics', 'Settings'].map((item, i) => (
          <div
            key={item}
            className="rounded-md px-2 py-1 text-[9px] font-semibold"
            style={{
              background: i === 0 ? '#0ea5e9' : 'transparent',
              color: i === 0 ? '#fff' : '#64748b',
            }}
          >
            {item}
          </div>
        ))}
      </div>
      <div className="flex-1 space-y-3 p-4">
        <p className="text-sm font-bold">Billing Workspace</p>
        <div className="grid grid-cols-3 gap-2">
          {['Revenue', 'Invoices', 'Paid'].map((item) => (
            <div key={item} className="rounded-lg border p-2" style={{ borderColor: '#e2e8f0' }}>
              <span className="mb-1 block h-2 w-2 rounded-full" style={{ background: '#0ea5e9' }} />
              <p className="text-[9px] font-semibold">{item}</p>
              <div className="mt-1 h-1 w-8 rounded" style={{ background: '#e2e8f0' }} />
            </div>
          ))}
        </div>
        <div className="rounded-lg border p-3" style={{ borderColor: '#e2e8f0' }}>
          <p className="mb-2 text-[10px] font-bold">Payment Flow</p>
          <div className="flex items-center justify-between">
            {['Created', 'Pending', 'Paid'].map((step, i) => (
              <div key={step} className="flex flex-col items-center gap-1">
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ background: i < 2 ? '#0ea5e9' : '#bae6fd' }}
                />
                <span className="text-[8px]" style={{ color: '#64748b' }}>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    <p className="mx-auto mt-6 text-xs font-medium" style={{ color: '#0369a1' }}>
      Invoices · Payments · Analytics · Tenants
    </p>
  </div>
);

export default AuthPromo;