import { CheckCircle2, Clock3, DollarSign, FileText } from 'lucide-react';
import type { BillingOverview } from '../types/billing';

interface KpiCardsProps {
  overview: BillingOverview;
}

const formatCurrency = (value: number | undefined) => (
  value === undefined ? '—' : `$${value.toFixed(2)}`
);

const formatCount = (value: number | undefined) => (
  value === undefined ? '—' : value.toLocaleString()
);

const KpiCards = ({ overview }: KpiCardsProps) => {
  const cards = [
    { label: 'Total Revenue', value: formatCurrency(overview.paidRevenue), icon: DollarSign, color: 'green' },
    { label: 'Total Invoices', value: formatCount(overview.totalInvoices), icon: FileText, color: 'blue' },
    { label: 'Paid Invoices', value: formatCount(overview.paidInvoices), icon: CheckCircle2, color: 'purple' },
    { label: 'Pending Invoices', value: formatCount(overview.pendingInvoices), icon: Clock3, color: 'amber' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <article key={label} className="kpi-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="theme-muted text-sm font-medium">{label}</p>
              <p className="theme-text mt-2 text-2xl font-bold">{value}</p>
            </div>
            <span className={`kpi-icon kpi-icon-${color} rounded-xl p-3`}>
              <Icon size={21} aria-hidden="true" />
            </span>
          </div>
        </article>
      ))}
    </div>
  );
};

export default KpiCards;
