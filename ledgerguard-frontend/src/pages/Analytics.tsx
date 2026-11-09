import { useState, useEffect } from 'react';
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
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Analytics = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get('http://localhost:5000/api/billing/analytics', config);

        let paidCount = 0;
        let paidAmount = 0;
        let pendingCount = 0;

        data.forEach((item: any) => {
          if (item._id === 'paid') {
            paidCount = item.count;
            paidAmount = item.totalAmount;
          } else if (item._id === 'pending') {
            pendingCount = item.count;
          }
        });

        setChartData({
          labels: ['Revenue by Status'],
          datasets: [
            {
              label: 'Paid Revenue ($)',
              data: [paidAmount],
              backgroundColor: '#22c55e',
              borderRadius: 8,
            }
          ],
          pieData: {
            labels: ['Paid Invoices', 'Other Invoices'],
            datasets: [
              {
                data: [paidCount, pendingCount],
                backgroundColor: ['#3b5fe2', '#f87171'],
                borderWidth: 0,
              }
            ]
          }
        });
      } catch (error) {
        console.error('Error fetching analytics', error);
      }
    };
    fetchAnalytics();
  }, [userInfo.token]);

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
    },
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Analytics Pipeline</h2>
        <p className="text-gray-500">Real-time usage and cost metrics.</p>
      </div>

      {chartData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Total Revenue Generated</h3>
            <Bar options={options} data={{
              labels: chartData.labels,
              datasets: chartData.datasets
            }} />
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 w-full text-left">Invoice Distribution</h3>
            <div className="w-64 h-64">
              <Doughnut data={chartData.pieData} />
            </div>
          </div>
        </div>
      ) : (
        <div className="text-gray-500">Loading analytics data...</div>
      )}
    </div>
  );
};

export default Analytics;