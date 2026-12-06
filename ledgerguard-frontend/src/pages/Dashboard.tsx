import { useEffect, useState } from 'react';
import axios from 'axios';
import { ShieldCheck } from 'lucide-react';
import KpiCards from '../components/KpiCards';
import type { BillingAnalytics, UserInfo } from '../types/billing';

const formatMetric = (value: number | undefined, suffix = '') => (
  value === undefined ? '—' : `${value.toFixed(2)}${suffix}`
);

const Dashboard = () => {
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}') as UserInfo;
  const [analyticsData, setAnalyticsData] = useState<BillingAnalytics | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setErrorMessage('');
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get<BillingAnalytics>(
          `${import.meta.env.VITE_API_URL}/api/billing/analytics`,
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
    <div className="mx-auto max-w-6xl space-y-4">
      <section
        className="flex items-center gap-4 rounded-xl px-4 py-4 sm:px-5"
        style={{
          background: 'linear-gradient(90deg, #1e40af 0%, #2b4bd6 55%, #1e3fc4 100%)',
          boxShadow: '0 6px 20px rgba(30,64,175,0.22)',
        }}
      >
        <span
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-white"
          style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.25)' }}
        >
          <ShieldCheck size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-bold text-white sm:text-[17px]">
            Welcome back, {userInfo.name || 'User'}
          </h2>
          <p className="mt-0.5 text-[11px]" style={{ color: '#c7d6ff' }}>
            Dashboard Overview · Enterprise Billing Engine — your real-time billing summary
          </p>
        </div>
      </section>

      {errorMessage ? (
        <p className="theme-error rounded-xl border p-4 text-sm" role="alert">
          {errorMessage}
        </p>
      ) : analyticsData ? (
        <>
          <KpiCards overview={overview ?? {}} reportMetrics={reportMetrics} />
          <section className="kpi-card grid grid-cols-1 gap-4 rounded-xl px-5 py-5 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-blue-600">Performance Metrics</p>
              <p className="theme-text text-base font-bold">
                Avg Invoice Value: <span className="text-blue-600">${formatMetric(reportMetrics?.averageInvoiceValue)}</span>
              </p>
            </div>
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-blue-600">Success Rate</p>
              <p className="theme-text text-base font-bold">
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