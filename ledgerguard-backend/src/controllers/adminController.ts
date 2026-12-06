import { Response } from "express";
import mongoose from "mongoose";
import { AuthRequest } from "../middlewares/authMiddleware";
import User from "../models/User"; // Ye master DB se connect hai
import invoiceSchema from "../models/Invoice";
import { getTenantConnection } from "../config/dynamicDb";
import jwt from 'jsonwebtoken';
import { getPrivateKey } from '../utils/keyManager';

const privateKey = getPrivateKey();

// --- Types Add Kar ---
interface TenantInfo {
    _id: string;
    adminName: string;
    email: string;
    createdAt: string;
}

interface InvoiceDoc {
    _id: string;
    clientName: string;
    amount: number;
    status: string;
    createdAt: string;
    tenantId: string;
}

interface MonthlyData {
    _id: string;
    paidRevenue: number;
    pendingAmount: number;
    totalInvoices: number;
}

// 1. Saare Tenants (Clients) ki list nikalna
export const getAllTenants = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const tenants: TenantInfo[] = await User.aggregate([
            { $match: { role: 'admin' } },
            {
                $group: {
                    _id: "$tenantId",
                    adminName: { $first: "$name" },
                    email: { $first: "$email" },
                    createdAt: { $first: "$createdAt" }
                }
            }
        ]);
        res.status(200).json(tenants);
    } catch (error) {
        res.status(500).json({ message: "Error fetching tenants" });
    }
};

// 2. Kisi bhi Tenant ka data delete karna (Drop Database)
export const deleteTenant = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { tenantId } = req.params;

        // 1. Master DB se user delete karo
        await User.deleteMany({ tenantId });

        // 2. Us tenant ka alag database delete karo
        const dbName = `ledgerguard_${tenantId}`;
        const db = mongoose.connection.useDb(dbName);
        await db.dropDatabase();

        res.status(200).json({ message: `Tenant ${tenantId} and its database deleted successfully.` });
    } catch (error) {
        res.status(500).json({ message: "Error deleting tenant" });
    }
};

// 3. Kisi bhi Tenant ke roop mein Login karna (Impersonation)
export const impersonateTenant = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { tenantId } = req.body;

        // Validation
        if (typeof tenantId !== 'string' || !tenantId.trim() || tenantId === 'system') {
            res.status(400).json({ message: "Invalid tenant ID" });
            return;
        }

        const user = await User.findOne({ tenantId, role: 'admin' });

        if (!user) {
            res.status(404).json({ message: "Tenant user not found" });
            return;
        }

        const token = jwt.sign(
            { id: user._id, tenantId: user.tenantId, role: user.role },
            privateKey,
            { algorithm: 'RS256', expiresIn: '1d' }
        );

        res.status(200).json({
            _id: user._id, name: user.name, email: user.email,
            tenantId: user.tenantId, role: user.role, token
        });
    } catch (error) {
        res.status(500).json({ message: "Error impersonating tenant" });
    }
};

export const getAdminOverview = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const tenants: string[] = await User.distinct("tenantId", { role: "admin" });

        let totalInvoices = 0;
        let totalRevenue = 0;
        let paidRevenue = 0;
        let pendingAmount = 0;
        let paidInvoices = 0;
        let pendingInvoices = 0;

        for (const tenantId of tenants) {
            const db = await getTenantConnection(tenantId);
            const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

            const stats = await Invoice.aggregate([
                {
                    $group: {
                        _id: null,
                        totalInvoices: { $sum: 1 },
                        totalRevenue: { $sum: "$amount" },
                        paidRevenue: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] } },
                        pendingAmount: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0] } },
                        paidInvoices: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, 1, 0] } },
                        pendingInvoices: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
                    },
                },
            ]);

            if (stats[0]) {
                totalInvoices += stats[0].totalInvoices;
                totalRevenue += stats[0].totalRevenue;
                paidRevenue += stats[0].paidRevenue;
                pendingAmount += stats[0].pendingAmount;
                paidInvoices += stats[0].paidInvoices;
                pendingInvoices += stats[0].pendingInvoices;
            }
        }

        res.status(200).json({
            totalTenants: tenants.length,
            totalInvoices,
            totalRevenue,
            paidRevenue,
            pendingAmount,
            paidInvoices,
            pendingInvoices,
        });
    } catch (error) {
        console.error("Admin overview error:", error);
        res.status(500).json({ message: "Error fetching overview" });
    }
};

// 2. All Invoices from all tenants
export const getAllInvoices = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const tenants: string[] = await User.distinct("tenantId", { role: "admin" });
        const allInvoices: InvoiceDoc[] = [];

        for (const tenantId of tenants) {
            const db = await getTenantConnection(tenantId);
            const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

            const invoices = await Invoice.find({})
                .select("clientName amount status createdAt")
                .sort({ createdAt: -1 })
                .lean();

            invoices.forEach((inv: InvoiceDoc) => {
                allInvoices.push({ ...inv, tenantId });
            });
        }
        allInvoices.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        res.status(200).json(allInvoices);
    } catch (error) {
        res.status(500).json({ message: "Error fetching invoices" });
    }
};

// 3. Overall Analytics
export const getAdminAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const tenants: string[] = await User.distinct("tenantId", { role: "admin" });
        const monthlyMap: Record<string, { paidRevenue: number; pendingAmount: number; totalInvoices: number }> = {};

        for (const tenantId of tenants) {
            const db = await getTenantConnection(tenantId);
            const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

            const monthly = await Invoice.aggregate([
                { $match: { createdAt: { $type: "date" } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                        totalInvoices: { $sum: 1 },
                        paidRevenue: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] } },
                        pendingAmount: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0] } },
                    },
                },
            ]);

            monthly.forEach((m: MonthlyData) => {
                if (!monthlyMap[m._id]) {
                    monthlyMap[m._id] = { paidRevenue: 0, pendingAmount: 0, totalInvoices: 0 };
                }
                monthlyMap[m._id].paidRevenue += m.paidRevenue;
                monthlyMap[m._id].pendingAmount += m.pendingAmount;
                monthlyMap[m._id].totalInvoices += m.totalInvoices;
            });
        }

        const monthlyAnalytics = Object.entries(monthlyMap)
            .map(([month, data]) => ({ _id: month, ...data }))
            .sort((a, b) => a._id.localeCompare(b._id));

        res.status(200).json({ monthlyAnalytics });
    } catch (error) {
        console.error("Admin analytics error:", error);
        res.status(500).json({ message: "Error fetching analytics" });
    }
};