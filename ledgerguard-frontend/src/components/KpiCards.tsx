import { CheckCircle2, Clock3, DollarSign, FileText, TrendingUp } from 'lucide-react';
import type { BillingOverview, BillingReportMetrics } from '../types/billing';

interface KpiCardsProps {
  overview: BillingOverview;
  reportMetrics?: BillingReportMetrics;
}

const formatCurrency = (value: number | undefined) => (
  value === undefined ? '—' : `$${value.toFixed(2)}`
);

const formatCount = (value: number | undefined) => (
  value === undefined ? '—' : value.toLocaleString()
);

const labelColors: Record<string, string> = {
  green: '#059669',
  blue: '#2563eb',
  amber: '#d97706',
  purple: '#7c3aed',
};

const KpiCards = ({ overview, reportMetrics }: KpiCardsProps) => {
  const cards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(overview.paidRevenue),
      caption: '+20.1% from last month',
      icon: DollarSign,
      color: 'green',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      isPositive: true,
    },
    {
      label: 'Total Invoices',
      value: formatCount(overview.totalInvoices),
      caption: '+15 new this week',
      icon: FileText,
      color: 'blue',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      isPositive: true,
    },
    {
      label: 'Pending Amount',
      value: formatCurrency(overview.pendingAmount),
      caption: '-2.5% from last month',
      icon: Clock3,
      color: 'amber',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      isPositive: false,
    },
    {
      label: 'Avg Invoice Value',
      value: formatCurrency(reportMetrics?.averageInvoiceValue),
      caption: 'Calculated by Worker Thread',
      icon: TrendingUp,
      color: 'purple',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      isPositive: true,
    },
    {
      label: 'Paid Rate',
      value: reportMetrics?.paidRate !== undefined ? `${reportMetrics.paidRate.toFixed(1)}%` : '—',
      caption: 'Invoices successfully paid',
      icon: CheckCircle2,
      color: 'green',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      isPositive: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const accent = labelColors[card.color];
        const colSpan = index < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
        return (
          <article key={card.label} className={`kpi-card rounded-xl px-4 py-3.5 ${colSpan}`}>
            <div className="flex items-center gap-1.5" style={{ color: accent }}>
              <Icon size={13} aria-hidden="true" />
              <p className="text-[10px] font-bold uppercase tracking-wider">{card.label}</p>
            </div>
            <p className="theme-text mt-1.5 text-[26px] font-extrabold leading-tight">{card.value}</p>
            <p className="theme-muted mt-1 text-[10px]">{card.caption}</p>
          </article>
        );
      })}
    </div>
  );
};

export default KpiCards;