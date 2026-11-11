
import { parentPort, workerData } from "worker_threads";

interface AnalyticsData {
  overview: {
    totalInvoices: number;
    totalRevenue: number;
    paidRevenue: number;
    pendingAmount: number;
    paidInvoices: number;
    pendingInvoices: number;
  };
  monthlyAnalytics: Array<{
    _id: string;
    totalInvoices: number;
    totalRevenue: number;
    paidRevenue: number;
    pendingAmount: number;
  }>;
}

if (!parentPort) {
  throw new Error("Report worker must run inside a Worker Thread");
}

const { overview, monthlyAnalytics } = workerData as AnalyticsData;

// Calculate additional report metrics.
const averageInvoiceValue =
  overview.totalInvoices > 0
    ? overview.totalRevenue / overview.totalInvoices
    : 0;

const paidRate =
  overview.totalInvoices > 0
    ? (overview.paidInvoices / overview.totalInvoices) * 100
    : 0;

const monthlyGrowth = monthlyAnalytics.map((month, index) => {
  const previousMonth = monthlyAnalytics[index - 1];

  let growthPercentage = 0;

  if (previousMonth && previousMonth.totalRevenue !== 0) {
    growthPercentage =
      ((month.totalRevenue - previousMonth.totalRevenue) /
        previousMonth.totalRevenue) *
      100;
  }

  return {
    month: month._id,
    revenueGrowthPercentage: Number(growthPercentage.toFixed(2)),
  };
});

parentPort.postMessage({
  averageInvoiceValue: Number(averageInvoiceValue.toFixed(2)),
  paidRate: Number(paidRate.toFixed(2)),
  monthlyGrowth,
});
