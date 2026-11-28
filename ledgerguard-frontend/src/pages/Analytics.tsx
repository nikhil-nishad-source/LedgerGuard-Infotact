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
                backgroundColor: '#22c55e',
                borderRadius: 8,
              },
            ],
          },
          invoiceDistribution: {
            labels: ['Paid Invoices', 'Pending Invoices'],
            datasets: [
              {
                data: [overview.paidInvoices ?? 0, overview.pendingInvoices ?? 0],
                backgroundColor: ['#3b5fe2', '#f87171'],
                borderWidth: 0,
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
    plugins: {
      legend: { position: 'top', labels: { color: textColor } },
    },
    scales: {
      x: { ticks: { color: textColor }, grid: { color: theme === 'dark' ? '#2b3b58' : '#e5eaf5' } },
      y: { ticks: { color: textColor }, grid: { color: theme === 'dark' ? '#2b3b58' : '#e5eaf5' } },
    },
  };
  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: {
      legend: { position: 'top', labels: { color: textColor } },
    },
  };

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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="kpi-card rounded-xl p-6">
            <h3 className="theme-text mb-4 text-lg font-semibold">Total Revenue Generated</h3>
            <Bar options={options} data={chartData.revenue} />
          </section>

          <section className="kpi-card flex flex-col items-center justify-center rounded-xl p-6">
            <h3 className="theme-text mb-4 w-full text-left text-lg font-semibold">Invoice Distribution</h3>
            <div className="h-64 w-64">
              <Doughnut options={doughnutOptions} data={chartData.invoiceDistribution} />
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
