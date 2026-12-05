import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, BarChart3, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';

// Types define kar rahe hain taaki TypeScript error na de
interface Feature {
  icon: React.ElementType;
  title: string;
  description: string;
}

type GridItem = [string, string, string];

const LandingPage = () => {
  const features: Feature[] = [
    {
      icon: ShieldCheck,
      title: 'Multi-Tenant Architecture',
      description: 'Each company gets a completely isolated database. Zero data leakage guaranteed.',
    },
    {
      icon: Lock,
      title: 'RSA-256 Security',
      description: 'Bank-grade asymmetric encryption for all API communications and JWT tokens.',
    },
    {
      icon: Zap,
      title: 'Fail-Proof Billing',
      description: 'Redis distributed locks and ACID transactions prevent double-charging.',
    },
    {
      icon: BarChart3,
      title: 'Real-Time Analytics',
      description: 'Live revenue tracking with MongoDB aggregation and Worker Threads.',
    },
  ];

  const primaryGradient = 'linear-gradient(90deg, #0ea5e9, #06b6d4)';
  const tint = { background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.22)' };
  const card = { background: 'var(--surface)', border: '1px solid var(--border-color)' };
  const gridBg = {
    backgroundImage:
      'linear-gradient(rgba(148,163,184,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.09) 1px, transparent 1px)',
    backgroundSize: '40px 40px',
  };

  const wrap = 'mx-auto w-full max-w-[1248px] px-4 sm:px-6';

  // Heading Component (TypeScript typed)
  const heading = (tag: string, title: string, sub: string) => (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-600">{tag}</p>
      <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl" style={{ color: 'var(--text-primary)' }}>{title}</h2>
      <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-secondary)' }}>{sub}</p>
    </div>
  );

  // Grid Component (TypeScript typed)
  const grid = (items: GridItem[], cols: string) => (
    <div className={`mt-10 grid grid-cols-1 gap-5 ${cols}`}>
      {items.map(([label, title, text]) => (
        <div key={title} className="flex h-full flex-col rounded-2xl p-6" style={card}>
          <span className="self-start rounded-full px-3 py-1 text-[11px] font-bold text-sky-600" style={tint}>{label}</span>
          <h3 className="mt-4 text-base font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{text}</p>
        </div>
      ))}
    </div>
  );

  const highlights: GridItem[] = [['RSA-256', 'Payload authenticity', ''], ['ACID', 'MongoDB transactions', ''], ['Redis', 'Distributed locks', ''], ['Socket.io', 'Live dashboard updates', '']];
  const problems: GridItem[] = [
    ['Data isolation', 'Keep every company separate', 'One organization’s data should never be visible to another. Requests are routed to the correct tenant data store.'],
    ['Reliability', 'Handle retries safely', 'Network failures during payments can cause duplicate charges. Event IDs and locks are designed to stop repeats.'],
    ['Visibility', 'See what is happening', 'Teams get usage metrics and historical analytics to understand their billing activity.'],
  ];
  const modules: GridItem[] = [
    ['01', 'API Gateway', 'Express and JWT identify each organization and route its requests securely.'],
    ['02', 'Dynamic Database Pool', 'Mongoose provisions and manages isolated tenant database connections at runtime.'],
    ['03', 'Idempotent Ledger', 'Redis locks, unique event IDs and ACID transactions protect billing operations.'],
    ['04', 'Analytics Dashboard', 'A React dashboard presents usage metrics over historical time ranges.'],
    ['05', 'Cryptographic Layer', 'RSA-256 asymmetric cryptography for payload authenticity.'],
    ['06', 'Billing Ledger', 'Create, search and filter invoices by paid or pending status in one table.'],
  ];
  const steps: GridItem[] = [
    ['Step 1', 'Authenticate', 'The gateway verifies the organization behind the request.'],
    ['Step 2', 'Select tenant', 'The matching tenant database context is chosen.'],
    ['Step 3', 'Process safely', 'The billing operation runs under a lock inside a transaction.'],
    ['Step 4', 'Update dashboard', 'Data is returned and relevant updates are published.'],
  ];
  const safeguards: GridItem[] = [
    ['Detect', 'Unique event IDs', 'Each transaction request is identified so repeated requests can be detected.'],
    ['Coordinate', 'Redis distributed locks', 'Concurrent attempts to process the same billing operation are coordinated.'],
    ['Commit', 'ACID transactions', 'Related changes are committed together, or incomplete work is rolled back.'],
  ];
  const stack: GridItem[] = [
    ['Frontend', 'React and TypeScript', 'Chart.js, HTML5 / CSS and the Socket.io client.'],
    ['Backend', 'Node.js and Express', 'JWT authentication and REST APIs.'],
    ['Data', 'MongoDB and Redis', 'Mongoose models and Redis distributed locks.'],
    ['Real-time', 'Socket.io', 'WebSocket communication with JSON data exchange.'],
  ];
  const faqs: [string, string][] = [
    ['What is LedgerGuard?', 'A multi-tenant billing engine built as an internship project, focused on tenant isolation, reliable transactions and live analytics.'],
    ['How are duplicate payments handled?', 'The design combines unique event IDs, Redis distributed locks and MongoDB ACID transactions.'],
    ['How is tenant data separated?', 'Each request is routed to its own tenant data store through a managed Mongoose connection pool.'],
    ['What can I track on the dashboard?', 'Revenue, invoice counts, pending amount, average invoice value and paid rate.'],
  ];

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ backgroundColor: 'var(--app-bg)', ...gridBg }}>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b" style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <div className="mx-auto flex w-full max-w-[1248px] items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={tint}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#0ea5e9" />
                <path d="M2 17l10 5 10-5" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M2 12l10 5 10-5" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" fill="none" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight sm:text-base" style={{ color: 'var(--text-primary)' }}>LedgerGuard</p>
              <p className="hidden text-[9px] font-bold tracking-[0.2em] text-sky-600 min-[380px]:block">ENTERPRISE BILLING</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <Link to="/login" className="text-xs font-semibold hover:text-sky-600 sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-lg px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 sm:px-5 sm:text-sm"
              style={{ background: primaryGradient }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={`${wrap} grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-2 lg:py-24`}>
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-sky-700" style={tint}>
            🚀 Secure. Scalable. Real-Time.
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl" style={{ color: 'var(--text-primary)' }}>
            The Billing Engine for{' '}
            <span className="block text-sky-600">Modern SaaS.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base lg:mx-0" style={{ color: 'var(--text-secondary)' }}>
            Manage multi-tenant billing, prevent duplicate payments with Redis locks, and get real-time analytics — all with bank-grade RSA-256 security.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Link
              to="/register"
              className="flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5"
              style={{ background: primaryGradient, boxShadow: '0 10px 25px rgba(14,165,233,0.3)' }}
            >
              Start Free Trial <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="flex items-center justify-center rounded-xl px-7 py-3.5 text-sm font-bold transition hover:-translate-y-0.5"
              style={{ ...card, color: 'var(--text-primary)' }}
            >
              View Demo
            </Link>
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs lg:justify-start" style={{ color: 'var(--text-secondary)' }}>
            <CheckCircle2 size={14} className="shrink-0 text-sky-500" />
            No credit card required · Free forever for small teams
          </p>
        </div>

        {/* Dashboard preview (decorative) */}
        <div aria-hidden="true" className="mx-auto flex w-full max-w-xl overflow-hidden lg:mr-0 rounded-2xl" style={{ ...card, boxShadow: '0 24px 60px rgba(14,165,233,0.16)' }}>
          <div className="hidden w-32 shrink-0 border-r p-4 sm:block" style={{ borderColor: 'var(--border-color)' }}>
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-md bg-sky-500" />
              <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>Ledger</span>
            </div>
            <div className="mt-4 space-y-2 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              <p className="rounded-md bg-sky-500 px-2 py-1.5 text-white">Overview</p>
              <p className="px-2 py-1.5">Billing</p>
              <p className="px-2 py-1.5">Analytics</p>
              <p className="px-2 py-1.5">Settings</p>
            </div>
          </div>
          <div className="min-w-0 flex-1 p-4">
            <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Billing Workspace</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {['Revenue', 'Invoices', 'Paid'].map((label) => (
                <div key={label} className="rounded-lg p-2 sm:p-3" style={card}>
                  <div className="h-2 w-2 rounded-full bg-sky-500" />
                  <p className="mt-2 text-[10px] font-bold" style={{ color: 'var(--text-primary)' }}>{label}</p>
                  <div className="mt-1.5 h-1 w-2/3 rounded-full bg-slate-300/50" />
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-lg p-3" style={card}>
              <p className="text-[11px] font-bold" style={{ color: 'var(--text-primary)' }}>Payment Flow</p>
              <div className="mt-3 flex justify-between text-center text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                {['Created', 'Pending', 'Paid'].map((step, i) => (
                  <div key={step}>
                    <div className={`mx-auto h-4 w-4 rounded-full ${i === 2 ? 'bg-sky-200' : 'bg-sky-500'}`} />
                    <p className="mt-1">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className={`${wrap} pb-16 sm:pb-24`}>
        <div className="grid grid-cols-2 gap-y-6 rounded-2xl py-6 text-center lg:grid-cols-4" style={card}>
          {highlights.map(([value, label]) => (
            <div key={value} className="px-3">
              <p className="text-2xl font-extrabold text-sky-600">{value}</p>
              <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${wrap} pb-16 sm:pb-24`}>
        {heading('Why LedgerGuard', 'Problems it is built to solve', 'Billing for many companies on one platform needs isolation, reliability and clear reporting.')}
        {grid(problems, 'md:grid-cols-3')}
      </section>

      {/* Features */}
      <section className={`${wrap} pb-16 sm:pb-24`}>
        {heading('Features', 'Built for Enterprise Scale', 'Everything you need to run a secure billing platform.')}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="h-full rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-lg" style={card}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl text-sky-600" style={tint}>
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className={`${wrap} pb-16 sm:pb-24`}>
        {heading('Core modules', 'What is inside the engine', 'Tenant-aware routing, transaction safety and analytics working together.')}
        {grid(modules, 'sm:grid-cols-2 lg:grid-cols-3')}
      </section>

      <section className={`${wrap} pb-16 sm:pb-24`}>
        {heading('How it works', 'From request to dashboard', 'Every billing request follows the same protected path.')}
        {grid(steps, 'sm:grid-cols-2 lg:grid-cols-4')}
      </section>

      <section className={`${wrap} pb-16 sm:pb-24`}>
        {heading('Reliability', 'Protecting billing operations', 'A retry after a timeout is designed not to create a second charge.')}
        {grid(safeguards, 'md:grid-cols-3')}
      </section>

      <section className={`${wrap} pb-16 sm:pb-24`}>
        {heading('Technology', 'The stack behind it', 'Familiar, well supported tools from frontend to cache.')}
        {grid(stack, 'sm:grid-cols-2 lg:grid-cols-4')}
      </section>

      <section className={`${wrap} pb-16 sm:pb-24`}>
        {heading('FAQ', 'Common questions', 'Quick answers about the project.')}
        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="rounded-xl p-5" style={card}>
              <summary className="cursor-pointer text-sm font-bold sm:text-base" style={{ color: 'var(--text-primary)' }}>{q}</summary>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className={`${wrap} pb-16 sm:pb-24`}>
        <div className="rounded-2xl px-5 py-10 text-center sm:p-12" style={{ background: 'linear-gradient(90deg, #1e40af, #2b4bd6, #1e40af)', boxShadow: '0 16px 40px rgba(30,64,175,0.25)' }}>
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Ready to secure your billing?</h2>
          <p className="mt-2 text-sm" style={{ color: '#c7d6ff' }}>Join hundreds of companies using LedgerGuard.</p>
          <Link to="/register" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-blue-700 transition-transform hover:scale-105">
            Create Free Account <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-4 py-6 text-center text-xs" style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-secondary)' }}>
        © 2026 LedgerGuard · Enterprise Billing Engine · Built for Infotact Solutions
      </footer>
    </div>
  );
};

export default LandingPage;