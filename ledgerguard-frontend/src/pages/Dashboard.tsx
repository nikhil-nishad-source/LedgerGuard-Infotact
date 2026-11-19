import { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowUpRight, ArrowDownRight, DollarSign, Users, Activity, TrendingUp, CheckCircle } from 'lucide-react';

const Dashboard = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get('http://localhost:5000/api/billing/analytics', config);
        setAnalyticsData(data);
      } catch (error) {
        console.error('Error fetching analytics', error);
      }
    };
    fetchAnalytics();
  }, [userInfo.token]);

  if (!analyticsData) {
    return <div className="flex justify-center items-center h-64 text-gray-500">Loading analytics data...</div>;
  }

  const { overview, reportMetrics } = analyticsData;

  const statCards = [
    {
      label: 'Total Revenue',
      value: `$${overview.paidRevenue.toFixed(2)}`,
      change: '+20.1% from last month',
      positive: true,
      icon: DollarSign,
      iconBg: 'linear-gradient(135deg, #22c55e 0%, #4ade80 100%)',
      iconShadow: 'rgba(34,197,94,0.25)',
      changeBg: '#f0fdf4',
      changeColor: '#16a34a',
    },
    {
      label: 'Total Invoices',
      value: overview.totalInvoices.toString(),
      change: '+15 new this week',
      positive: true,
      icon: Users,
      iconBg: 'linear-gradient(135deg, #3b5fe2 0%, #6a8ef0 100%)',
      iconShadow: 'rgba(59,95,226,0.25)',
      changeBg: '#eff3ff',
      changeColor: '#3b5fe2',
    },
    {
      label: 'Pending Amount',
      value: `$${overview.pendingAmount.toFixed(2)}`,
      change: '-2.5% from last month',
      positive: false,
      icon: Activity,
      iconBg: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
      iconShadow: 'rgba(239,68,68,0.25)',
      changeBg: '#fff5f5',
      changeColor: '#dc2626',
    },
    {
      label: 'Avg Invoice Value',
      value: `$${reportMetrics.averageInvoiceValue.toFixed(2)}`,
      change: 'Calculated by Worker Thread',
      positive: true,
      icon: TrendingUp,
      iconBg: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
      iconShadow: 'rgba(245,158,11,0.25)',
      changeBg: '#fffbeb',
      changeColor: '#d97706',
    },
    {
      label: 'Paid Rate',
      value: `${reportMetrics.paidRate.toFixed(1)}%`,
      change: 'Invoices successfully paid',
      positive: true,
      icon: CheckCircle,
      iconBg: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
      iconShadow: 'rgba(139,92,246,0.25)',
      changeBg: '#f5f3ff',
      changeColor: '#7c3aed',
    }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div
        className="rounded-2xl px-6 py-6 sm:px-8 sm:py-7"
        style={{
          background: 'linear-gradient(135deg, #3b5fe2 0%, #5b7ff5 60%, #7a9aff 100%)',
          boxShadow: '0 8px 32px rgba(59,95,226,0.25)',
        }}
      >
        <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: '#c0d0ff' }}>
          Enterprise Billing Engine
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-white">Dashboard Overview</h2>
        <p className="mt-1 text-sm" style={{ color: '#c0d0ff' }}>
          Welcome back, {userInfo.name || 'User'} — here is your real-time billing summary.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="rounded-2xl p-6 transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.92)',
                backdropFilter: 'blur(8px)',
                border: '1.5px solid rgba(214,224,245,0.8)',
                boxShadow: '0 4px 20px rgba(66,103,212,0.08)',
              }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium" style={{ color: '#7a8baa' }}>
                    {card.label}
                  </p>
                  <h3 className="text-3xl font-bold mt-2" style={{ color: '#1a2340' }}>
                    {card.value}
                  </h3>
                </div>
                <div
                  className="p-3 rounded-xl"
                  style={{ background: card.iconBg, boxShadow: `0 4px 14px ${card.iconShadow}` }}
                >
                  <Icon size={22} color="white" />
                </div>
              </div>

              <div
                className="mt-4 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold"
                style={{ background: card.changeBg, color: card.changeColor }}
              >
                {card.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                <span>{card.change}</span>
              </div>
            </div>
          );
        })}
      </div>

            {/* Quick Stats Banner (Worker Thread Metrics) */}
      <div
        className="rounded-2xl px-6 py-5 sm:px-8 mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        style={{
          background: 'rgba(255,255,255,0.92)',
          border: '1.5px solid rgba(214,224,245,0.8)',
          boxShadow: '0 4px 20px rgba(66,103,212,0.08)',
        }}
      >
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: '#3b5fe2' }}>
            Performance Metrics
          </p>
          <p className="text-lg font-bold" style={{ color: '#1a2340' }}>
            Avg Invoice Value: <span className="text-blue-600">${analyticsData.reportMetrics.averageInvoiceValue.toFixed(2)}</span>
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: '#3b5fe2' }}>
            Success Rate
          </p>
          <p className="text-lg font-bold" style={{ color: '#1a2340' }}>
            Paid Rate: <span className="text-green-600">{analyticsData.reportMetrics.paidRate.toFixed(1)}%</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;