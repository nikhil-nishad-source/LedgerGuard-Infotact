import { useEffect, useState } from 'react';
import axios from 'axios';
import KpiCards from '../components/KpiCards';
import type { BillingAnalytics, UserInfo } from '../types/billing';

const formatMetric = (value: number | undefined, suffix = '') => (
  value === undefined ? '—' : `${value.toFixed(2)}${suffix}`
);

const Dashboard = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}') as UserInfo;
  const [analyticsData, setAnalyticsData] = useState<BillingAnalytics | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setErrorMessage('');
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get<BillingAnalytics>(
          'http://localhost:5000/api/billing/analytics',
          config
        );
        setAnalyticsData(data);
      } catch (error) {
        console.error('Error fetching analytics', error);
        setErrorMessage('Unable to load dashboard analytics. Please try again later.');
      }
    };
    fetchAnalytics();
  }, [userInfo.token]);

  const overview = analyticsData?.overview;
  const reportMetrics = analyticsData?.reportMetrics;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section
        className="rounded-2xl px-6 py-6 sm:px-8 sm:py-7"
        style={{
          background: 'linear-gradient(135deg, #3b5fe2 0%, #5b7ff5 60%, #7a9aff 100%)',
          boxShadow: '0 8px 32px rgba(59,95,226,0.25)',
        }}
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest" style={{ color: '#c0d0ff' }}>
          Enterprise Billing Engine
        </p>
        <h2 className="text-2xl font-bold text-white sm:text-3xl">Dashboard Overview</h2>
        <p className="mt-1 text-sm" style={{ color: '#c0d0ff' }}>
          Welcome back, {userInfo.name || 'User'} — here is your real-time billing summary.
        </p>
      </section>

      {errorMessage ? (
        <p className="theme-error rounded-xl border p-4 text-sm" role="alert">
          {errorMessage}
        </p>
      ) : analyticsData ? (
        <>
          <KpiCards overview={overview ?? {}} reportMetrics={reportMetrics} />
          <section className="kpi-card flex flex-col gap-5 rounded-2xl px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-blue-600">
                Performance Metrics
              </p>
              <p className="theme-text text-lg font-bold">
                Avg Invoice Value: <span className="text-blue-600">${formatMetric(reportMetrics?.averageInvoiceValue)}</span>
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-blue-600">
                Success Rate
              </p>
              <p className="theme-text text-lg font-bold">
                Paid Rate: <span className="text-green-600">{formatMetric(reportMetrics?.paidRate, '%')}</span>
              </p>
            </div>
          </section>
        </>
      ) : (
        <div className="theme-muted flex h-64 items-center justify-center" role="status">
          Loading analytics data...
        </div>
      )}
    </div>
  );
};

export default Dashboard;
