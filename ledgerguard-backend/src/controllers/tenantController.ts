import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { getTenantConnection } from '../config/dynamicDb';
import mongoose from 'mongoose';

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user?.tenantId;

    if (!tenantId) {
      res.status(400).json({ message: 'Tenant ID missing from token' });
      return;
    }

    const tenantDb = await getTenantConnection(tenantId);

    res.status(200).json({
      message: `Data fetched from isolated database: ledgerguard_${tenantId}`,
      stats: {
        totalRevenue: 0,
        activeTenants: 1,
        failedTransactions: 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching tenant data' });
  }
};