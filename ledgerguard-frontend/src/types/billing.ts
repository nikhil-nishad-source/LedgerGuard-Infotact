export interface UserInfo {
  name?: string;
  role?: string;
  token?: string;
}

export interface BillingInvoice {
  _id: string;
  clientName: string;
  amount: number;
  status: 'paid' | 'pending';
  createdAt: string;
}

export interface BillingOverview {
  paidRevenue?: number;
  totalInvoices?: number;
  paidInvoices?: number;
  pendingInvoices?: number;
  pendingAmount?: number;
}

export interface BillingReportMetrics {
  averageInvoiceValue?: number;
  paidRate?: number;
  monthlyGrowth?: number;
}

export interface BillingAnalytics {
  overview?: BillingOverview;
  reportMetrics?: BillingReportMetrics;
  dailyAnalytics?: Array<{
    _id: string;
    totalInvoices: number;
    totalRevenue: number;
    paidRevenue: number;
    pendingAmount: number;
  }>;
  yearlyAnalytics?: Array<{
    _id: string;
    totalInvoices: number;
    totalRevenue: number;
    paidRevenue: number;
    pendingAmount: number;
  }>;
}

export type AnalyticsRange = '7d' | '14d' | '1m' | '3m' | '6m' | '1y' | 'all' | 'custom';

export interface CustomRange {
  startDate: string;
  endDate: string;
}