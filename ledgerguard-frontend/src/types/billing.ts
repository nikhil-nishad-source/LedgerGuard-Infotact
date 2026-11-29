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
}
