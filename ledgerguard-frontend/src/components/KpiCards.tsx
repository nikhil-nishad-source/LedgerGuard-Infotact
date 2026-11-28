import { CheckCircle2, Clock3, DollarSign, FileText, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        // Upar 3 cards (index 0,1,2) => lg:col-span-2 (har ek 1/3 width)
        // Neeche 2 cards (index 3,4) => lg:col-span-3 (har ek 1/2 width)
        const colSpan = index < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
        const TrendIcon = card.isPositive ? ArrowUpRight : ArrowDownRight;

        return (
          <article
            key={card.label}
            className={`kpi-card rounded-2xl p-5 sm:p-6 ${colSpan}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="theme-muted text-sm font-medium">{card.label}</p>
                <p className="theme-text mt-2 text-2xl font-bold">{card.value}</p>
              </div>
              <span className={`kpi-icon kpi-icon-${card.color} rounded-xl p-3`}>
                <Icon size={21} aria-hidden="true" />
              </span>
            </div>
            <div className={`mt-4 inline-flex items-center gap-1 rounded-lg ${card.bgColor} px-3 py-1.5 text-xs font-semibold ${card.textColor}`}>
              <TrendIcon size={14} />
              <span>{card.caption}</span>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default KpiCards;