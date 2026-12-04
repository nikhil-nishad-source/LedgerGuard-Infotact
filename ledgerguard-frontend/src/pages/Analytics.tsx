import { useEffect, useState } from 'react';
import axios from 'axios';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import type { BillingAnalytics, UserInfo, AnalyticsRange } from '../types/billing';
import useTheme from '../context/useTheme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

ChartJS.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";
ChartJS.defaults.font.size = 11;

interface TrendData {
  labels: string[];
  paidData: number[];
  pendingData: number[];
  totalRevenue: number;
  growth: number;
}

const rangeOptions: { label: string; value: AnalyticsRange }[] = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 14 Days', value: '14d' },
  { label: 'Last 1 Month', value: '1m' },
  { label: 'Last 3 Months', value: '3m' },
  { label: 'Last 6 Months', value: '6m' },
  { label: 'Last 1 Year', value: '1y' },
  { label: 'All Time', value: 'all' },
  { label: 'Custom Range', value: 'custom' },
];

const getDateRange = (range: AnalyticsRange): { startDate?: string; endDate?: string } => {
  if (range === 'all') return {};
  if (range === 'custom') return {};
  const endDate = new Date();
  const startDate = new Date();
  switch (range) {
    case '7d': startDate.setDate(endDate.getDate() - 7); break;
    case '14d': startDate.setDate(endDate.getDate() - 14); break;
    case '1m': startDate.setMonth(endDate.getMonth() - 1); break;
    case '3m': startDate.setMonth(endDate.getMonth() - 3); break;
    case '6m': startDate.setMonth(endDate.getMonth() - 6); break;
    case '1y': startDate.setFullYear(endDate.getFullYear() - 1); break;
  }
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  };
};

const Analytics = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}') as UserInfo;
  const [trendData, setTrendData] = useState<TrendData | null>(null);
  const [chartData, setChartData] = useState<ChartData<'doughnut'> | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [range, setRange] = useState<AnalyticsRange>('1m');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const { theme } = useTheme();
  const textColor = theme === 'dark' ? '#e7edff' : '#1a2340';
  const mutedColor = theme === 'dark' ? '#a4b1cc' : '#8a94ad';
  const gridColor = theme === 'dark' ? '#2b3b58' : '#eef2f7';

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setErrorMessage('');
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        
        let params = {};
        if (range === 'custom' && customStart && customEnd) {
          params = { startDate: customStart, endDate: customEnd };
        } else if (range !== 'all' && range !== 'custom') {
          params = getDateRange(range);
        }

        const { data } = await axios.get<BillingAnalytics>(
          '${import.meta.env.VITE_API_URL}/api/billing/analytics',
          { ...config, params }
        );
        const overview = data.overview ?? {};
        const daily = data.dailyAnalytics ?? [];

        const labels: string[] = [];
        const paidData: number[] = [];
        const pendingData: number[] = [];

        daily.forEach((d) => {
          const [, month, day] = d._id.split('-');
          const dateLabel = `${day} ${new Date(0, Number(month) - 1).toLocaleString('en', { month: 'short' })}`;
          labels.push(dateLabel);
          paidData.push(d.paidRevenue ?? 0);
          pendingData.push(d.pendingAmount ?? 0);
        });

        if (labels.length === 0) {
          labels.push('No Data');
          paidData.push(0);
          pendingData.push(0);
        }

        const total = (overview.paidRevenue ?? 0) + (overview.pendingAmount ?? 0);
        const growth = total > 0 ? ((overview.paidRevenue ?? 0) / total) * 100 : 0;

        setTrendData({
          labels,
          paidData,
          pendingData,
          totalRevenue: overview.paidRevenue ?? 0,
          growth: Number(growth.toFixed(1)),
        });

        setChartData({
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
        });
      } catch (error) {
        console.error('Error fetching analytics', error);
        setErrorMessage('Unable to load analytics. Please try again later.');
      }
    };
    fetchAnalytics();
  }, [userInfo.token, range, customStart, customEnd]);

  const trendOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme === 'dark' ? '#1a2942' : '#ffffff',
        titleColor: textColor,
        bodyColor: textColor,
        borderColor: gridColor,
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
      },
    },
    scales: {
      x: {
        ticks: { color: mutedColor },
        grid: { display: false },
        border: { display: false },
      },
      y: {
        ticks: { color: mutedColor, maxTicksLimit: 5 },
        grid: { color: gridColor, borderDash: [4, 4] as number[] },
        border: { display: false },
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '74%',
    plugins: { legend: { display: false } },
  };

  const paidCount = chartData?.datasets[0].data[0] as number ?? 0;
  const pendingCount = chartData?.datasets[0].data[1] as number ?? 0;
  const totalCount = paidCount + pendingCount;
  const paidPercent = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;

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
      ) : trendData ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.9fr_1fr]">
          <section className="kpi-card rounded-2xl px-5 py-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="theme-text text-[15px] font-bold">Revenue Trend</h3>
                <p className="theme-muted text-xs">
                  {range === 'all' ? 'All Time' : range === 'custom' ? `${customStart} → ${customEnd}` : rangeOptions.find(o => o.value === range)?.label}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-4 text-[11px]" style={{ color: mutedColor }}>
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-5 rounded" style={{ background: '#2b5ce6' }} /> Paid
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-5 rounded" style={{ background: '#f5b800' }} /> Pending
                  </span>
                </div>
                <select
                  value={range}
                  onChange={(e) => setRange(e.target.value as AnalyticsRange)}
                  className="theme-input rounded-lg border px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {rangeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {range === 'custom' && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="theme-input rounded-lg border px-2 py-1 text-xs"
                />
                <span className="theme-muted text-xs">to</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="theme-input rounded-lg border px-2 py-1 text-xs"
                />
              </div>
            )}

            <div className="mt-3 flex items-end gap-3">
              <p className="theme-text text-4xl font-extrabold leading-none">
                ${trendData.totalRevenue.toLocaleString()}
              </p>
              <span
                className="mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                ▲ {trendData.growth}%
              </span>
              <span className="theme-muted mb-1 text-[11px]">paid revenue</span>
            </div>

            <div className="mt-4 h-64">
              <Line
                options={trendOptions}
                data={{
                  labels: trendData.labels,
                  datasets: [
                    {
                      label: 'Paid Revenue',
                      data: trendData.paidData,
                      borderColor: '#2b5ce6',
                      backgroundColor: (context) => {
                        const chart = context.chart;
                        const { ctx, chartArea } = chart;
                        if (!chartArea) return 'rgba(43, 92, 230, 0.1)';
                        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                        gradient.addColorStop(0, 'rgba(43, 92, 230, 0.25)');
                        gradient.addColorStop(1, 'rgba(43, 92, 230, 0)');
                        return gradient;
                      },
                      fill: true,
                      tension: 0.45,
                      cubicInterpolationMode: 'monotone',
                      borderWidth: 2.5,
                      pointRadius: 3,
                      pointHoverRadius: 6,
                      pointBackgroundColor: '#2b5ce6',
                      pointBorderColor: '#fff',
                      pointBorderWidth: 2,
                    },
                    {
                      label: 'Pending Amount',
                      data: trendData.pendingData,
                      borderColor: '#f5b800',
                      backgroundColor: 'transparent',
                      fill: false,
                      tension: 0.45,
                      cubicInterpolationMode: 'monotone',
                      borderWidth: 2.5,
                      pointRadius: 3,
                      pointHoverRadius: 6,
                      pointBackgroundColor: '#f5b800',
                      pointBorderColor: '#fff',
                      pointBorderWidth: 2,
                    },
                  ],
                }}
              />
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
              {chartData && <Doughnut options={doughnutOptions} data={chartData} />}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="theme-text text-3xl font-extrabold leading-none">{paidPercent}%</p>
                <p className="theme-muted mt-1 text-[11px]">of invoices paid</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                { label: 'Total', value: totalCount },
                { label: 'Paid', value: paidCount },
                { label: 'Pending', value: pendingCount },
              ].map((box) => (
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
                <span className="h-2 w-5 rounded-full" style={{ background: '#2b5ce6' }} /> Paid
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-5 rounded-full" style={{ background: '#f5b800' }} /> Pending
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