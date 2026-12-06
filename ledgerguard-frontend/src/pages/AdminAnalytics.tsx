import { useEffect, useState } from 'react';
import axios from 'axios';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
  ArcElement,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import useTheme from '../context/useTheme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

ChartJS.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";
ChartJS.defaults.font.size = 11;

interface AdminAnalyticsData {
  monthlyAnalytics: Array<{
    _id: string;
    paidRevenue: number;
    pendingAmount: number;
    totalInvoices: number;
  }>;
}

interface AdminOverviewData {
  totalTenants: number;
  totalInvoices: number;
  totalRevenue: number;
  paidRevenue: number;
  pendingAmount: number;
  paidInvoices: number;
  pendingInvoices: number;
}

const AdminAnalytics = () => {
  const [analyticsData, setAnalyticsData] = useState<AdminAnalyticsData | null>(null);
  const [overviewData, setOverviewData] = useState<AdminOverviewData | null>(null);
  const { theme } = useTheme();
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');

  const textColor = theme === 'dark' ? '#e7edff' : '#1a2340';
  const gridColor = theme === 'dark' ? '#2b3b58' : '#eef2f7';
  const mutedColor = theme === 'dark' ? '#a4b1cc' : '#8a94ad';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        
        // Dono APIs ek saath call karo
        const [analyticsRes, overviewRes] = await Promise.all([
          axios.get<AdminAnalyticsData>(`${import.meta.env.VITE_API_URL}/api/admin/analytics`, config),
          axios.get<AdminOverviewData>(`${import.meta.env.VITE_API_URL}/api/admin/overview`, config)
        ]);
        
        setAnalyticsData(analyticsRes.data);
        setOverviewData(overviewRes.data);
      } catch (error) {
        console.error('Error fetching admin analytics:', error);
      }
    };
    fetchData();
  }, [userInfo.token]);

  if (!analyticsData || !overviewData) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h2 className="theme-text text-2xl font-bold">Global Analytics</h2>
          <p className="theme-muted">Combined revenue trends across all companies.</p>
        </div>
        <div className="theme-muted" role="status">Loading global analytics...</div>
      </div>
    );
  }

  const labels = analyticsData.monthlyAnalytics.map((m) => m._id);
  const paidData = analyticsData.monthlyAnalytics.map((m) => m.paidRevenue);
  const pendingData = analyticsData.monthlyAnalytics.map((m) => m.pendingAmount);

  const paidCount = overviewData.paidInvoices || 0;
  const pendingCount = overviewData.pendingInvoices || 0;
  const totalCount = paidCount + pendingCount;
  const paidPercent = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;
  const growth = totalCount > 0 ? ((paidCount / totalCount) * 100) : 0;

  const doughnutData: ChartData<'doughnut'> = {
    labels: ['Paid Invoices', 'Pending Invoices'],
    datasets: [
      {
        data: [paidCount, pendingCount],
        backgroundColor: ['#2b5ce6', '#f5b800'],
        borderWidth: 0,
        borderRadius: 6,
        spacing: 2,
      },
    ],
  };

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
        grid: { color: gridColor },
        border: { display: false, dash: [4, 4] },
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

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="theme-text text-2xl font-bold">Global Analytics</h2>
        <p className="theme-muted">Combined revenue trends across all companies.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.9fr_1fr]">
        {/* Revenue Trend (Line Chart) */}
        <section className="kpi-card rounded-2xl px-5 py-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="theme-text text-[15px] font-bold">Revenue Trend</h3>
              <p className="theme-muted text-xs">All Time (Combined)</p>
            </div>
            <div className="flex items-center gap-4 text-[11px]" style={{ color: mutedColor }}>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-5 rounded" style={{ background: '#2b5ce6' }} /> Paid
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-5 rounded" style={{ background: '#f5b800' }} /> Pending
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-end gap-3">
            <p className="theme-text text-4xl font-extrabold leading-none">
              ${overviewData.paidRevenue.toLocaleString()}
            </p>
            <span
              className="mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ background: '#dcfce7', color: '#15803d' }}
            >
              ▲ {growth.toFixed(1)}%
            </span>
            <span className="theme-muted mb-1 text-[11px]">paid revenue</span>
          </div>

          <div className="mt-4 h-64">
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: 'Paid Revenue',
                    data: paidData,
                    borderColor: '#2b5ce6',
                    backgroundColor: (context) => {
                      const { ctx, chartArea } = context.chart;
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
                    data: pendingData,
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
              options={trendOptions}
            />
          </div>
        </section>

        {/* Invoice Distribution (Doughnut Chart) */}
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
            <Doughnut options={doughnutOptions} data={doughnutData} />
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
    </div>
  );
};

export default AdminAnalytics;