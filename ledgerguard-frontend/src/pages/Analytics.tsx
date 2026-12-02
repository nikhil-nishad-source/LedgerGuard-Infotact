import { useEffect, useState } from 'react';
import axios from 'axios';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import type { BillingAnalytics, UserInfo } from '../types/billing';
import useTheme from '../context/useTheme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

ChartJS.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";
ChartJS.defaults.font.size = 11;

interface AnalyticsCharts {
  revenue: ChartData<'bar'>;
  invoiceDistribution: ChartData<'doughnut'>;
}

const Analytics = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}') as UserInfo;
  const [chartData, setChartData] = useState<AnalyticsCharts | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const { theme } = useTheme();
  const textColor = theme === 'dark' ? '#e7edff' : '#1a2340';
  const mutedColor = theme === 'dark' ? '#a4b1cc' : '#8a94ad';
  const gridColor = theme === 'dark' ? '#2b3b58' : '#e9edf5';

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setErrorMessage('');
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get<BillingAnalytics>(
          'http://localhost:5000/api/billing/analytics',
          config
        );
        const overview = data.overview ?? {};

        setChartData({
          revenue: {
            labels: ['Revenue by Status'],
            datasets: [
              {
                label: 'Paid Revenue ($)',
                data: [overview.paidRevenue ?? 0],
                backgroundColor: '#2b5ce6',
                borderRadius: 10,
                maxBarThickness: 120,
              },
            ],
          },
          invoiceDistribution: {
            labels: ['Paid Invoices', 'Pending Invoices'],
            datasets: [
              {
                data: [overview.paidInvoices ?? 0, overview.pendingInvoices ?? 0],
                backgroundColor: ['#2b5ce6', '#f5b800'],
                borderWidth: 0,
                borderRadius: 6,
                spacing: 2,
              },
            ],
          },
        });
      } catch (error) {
        console.error('Error fetching analytics', error);
        setErrorMessage('Unable to load analytics. Please try again later.');
      }
    };
    fetchAnalytics();
  }, [userInfo.token]);

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: { color: mutedColor, usePointStyle: true, pointStyle: 'line', boxWidth: 22, boxHeight: 3 },
      },
    },
    scales: {
      x: { ticks: { color: mutedColor }, grid: { display: false }, border: { display: false } },
      y: {
        ticks: { color: mutedColor, maxTicksLimit: 6 },
        grid: { color: gridColor, borderDash: [4, 4] },
        border: { display: false },
      },
    },
  };
  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    rotation: -90,
    circumference: 180,
    cutout: '74%',
    plugins: {
      legend: { display: false },
    },
  };

  const revenueValue = chartData?.revenue.datasets[0].data[0] ?? 0;
  const [paidCount, pendingCount] = (chartData?.invoiceDistribution.datasets[0].data ?? [0, 0]) as number[];
  const totalCount = paidCount + pendingCount;
  const paidPercent = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;

  const statBoxes = [
    { label: 'Total', value: totalCount },
    { label: 'Paid', value: paidCount },
    { label: 'Pending', value: pendingCount },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="theme-text text-2xl font-bold">Analytics Pipeline</h2>
        <p className="theme-muted">Real-time usage and cost metrics.</p>
      </div>

      {errorMessage ? (
        <p className="theme-error rounded-xl border p-4 text-sm" role="alert">
          {errorMessage}
        </p>
      ) : chartData ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.9fr_1fr]">
          <section className="kpi-card rounded-2xl px-5 py-4">
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="theme-text text-[15px] font-bold">Total Revenue Generated</h3>
              <span className="theme-muted text-xs">Paid · to date</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <p className="theme-text text-3xl font-extrabold">{Number(revenueValue).toLocaleString()}</p>
              <span className="theme-muted text-xs">paid revenue ($)</span>
            </div>
            <div className="mt-2 h-64">
              <Bar options={options} data={chartData.revenue} />
            </div>
          </section>

          <section className="kpi-card flex flex-col rounded-2xl px-5 py-4">
            <div className="flex items-center justify-between">
              <h3 className="theme-text text-[15px] font-bold">Invoice Distribution</h3>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ background: '#fdf1c7', color: '#a16207' }}
              >
                Live
              </span>
            </div>

            <div className="relative mx-auto mt-4 h-40 w-full max-w-[280px]">
              <Doughnut options={doughnutOptions} data={chartData.invoiceDistribution} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 text-center">
                <p className="theme-text text-3xl font-extrabold leading-none">{paidPercent}%</p>
                <p className="theme-muted mt-1 text-[11px]">of invoices paid</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {statBoxes.map((box) => (
                <div
                  key={box.label}
                  className="rounded-xl py-2 text-center"
                  style={{ background: 'var(--surface-muted)' }}
                >
                  <p className="theme-text text-base font-bold">{box.value.toLocaleString()}</p>
                  <p className="theme-muted text-[11px]">{box.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-center gap-5 text-[11px]" style={{ color: textColor }}>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-5 rounded-full" style={{ background: '#2b5ce6' }} /> Paid Invoices
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-5 rounded-full" style={{ background: '#f5b800' }} /> Pending Invoices
              </span>
            </div>
          </section>
        </div>
      ) : (
        <div className="theme-muted" role="status">Loading analytics data...</div>
      )}
    </div>
  );
};

export default Analytics;