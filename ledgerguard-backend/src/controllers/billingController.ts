import { Response } from "express";
import mongoose, { ClientSession } from "mongoose";
import { AuthRequest } from "../middlewares/authMiddleware";
import { getTenantConnection } from "../config/dynamicDb";
import invoiceSchema from "../models/Invoice";
import { Worker } from "worker_threads";
import path from "path";
import { acquireLock, releaseLock, RedisLock } from "../utils/redisLock";
import { getCache, setCache, deleteCache } from "../utils/redisCache";
import { performance } from "perf_hooks";

interface MongooseError extends Error {
  code?: number;
  statusCode?: number;
}

interface InvoiceOverview {
  totalInvoices: number;
  totalRevenue: number;
  paidRevenue: number;
  pendingAmount: number;
  paidInvoices: number;
  pendingInvoices: number;
}

interface MonthlyAnalytics {
  _id: string;
  totalInvoices: number;
  totalRevenue: number;
  paidRevenue: number;
  pendingAmount: number;
}

interface ReportMetrics {
  averageInvoiceValue: number;
  paidRate: number;
  monthlyGrowth: number;
}

const runReportWorker = (data: {
  overview: InvoiceOverview;
  monthlyAnalytics: MonthlyAnalytics[];
}): Promise<ReportMetrics> => {
  return new Promise((resolve, reject) => {
    const isTypeScript = __filename.endsWith(".ts");
    const workerPath = path.resolve(
      __dirname,
      "../workers",
      `reportWorker.${isTypeScript ? "ts" : "js"}`,
    );
    const worker = new Worker(workerPath, {
      workerData: data,
      ...(isTypeScript ? { execArgv: ["--import", "tsx"] } : {}),
    });
    worker.once("message", (message: ReportMetrics) => resolve(message));
    worker.once("error", reject);
    worker.once("exit", (code) => {
      if (code !== 0) {
        reject(new Error(`Report worker stopped with exit code ${code}`));
      }
    });
  });
};

export const createInvoice = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const tenantId = req.user?.tenantId;
  const body: unknown = req.body;

  if (!tenantId) {
    res.status(400).json({ message: "Tenant missing" });
    return;
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    !("clientName" in body) ||
    !("amount" in body) ||
    !("idempotencyKey" in body)
  ) {
    res.status(400).json({ message: "Invalid invoice details" });
    return;
  }

  const { clientName, amount, idempotencyKey } = body;

  if (
    typeof clientName !== "string" ||
    !clientName.trim() ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    typeof idempotencyKey !== "string" ||
    !idempotencyKey.trim()
  ) {
    res.status(400).json({ message: "Invalid invoice details" });
    return;
  }

  const lockKey = `ledgerguard:invoice:${tenantId}:${idempotencyKey}`;
  let lock: RedisLock | null;

  try {
    lock = await acquireLock(lockKey);
  } catch (error: unknown) {
    console.error("Redis lock error:", error);
    res.status(503).json({
      message:
        "Transaction service temporarily unavailable. Redis lock could not be acquired.",
    });
    return;
  }

  if (!lock) {
    res.status(409).json({
      message: "This transaction is already being processed. Please try again.",
    });
    return;
  }

  let session: ClientSession | undefined;

  try {
    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

    session = await db.startSession();
    session.startTransaction();

    const existingInvoice = await Invoice.findOne({ idempotencyKey }).session(
      session,
    );
    if (existingInvoice) {
      await session.abortTransaction();
      res.status(409).json({
        message:
          "Duplicate transaction detected. This invoice was already created.",
        rollbackStatus: "ROLLED_BACK",
      });
      return;
    }

    const newInvoice = new Invoice({
      clientName,
      amount,
      status: "pending",
      idempotencyKey,
    });

    await newInvoice.save({ session });
    await session.commitTransaction();

    // Cache invalidate karo
    await deleteCache(`invoices:${tenantId}:page:1:limit:10`);

    const io = req.app.get("io");
    if (io) {
      io.to(`tenant_${tenantId}`).emit("invoice_created", newInvoice);
    }

    res.status(201).json(newInvoice);
  } catch (error: unknown) {
    let rollbackConfirmed = false;

    if (session?.inTransaction()) {
      try {
        await session.abortTransaction();
        rollbackConfirmed = true;
      } catch (rollbackError: unknown) {
        console.error("Transaction rollback error:", rollbackError);
      }
    }

    const isDuplicateKeyError =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000;

    if (isDuplicateKeyError) {
      res.status(409).json({
        message: "Duplicate transaction detected by database constraint.",
        rollbackStatus: rollbackConfirmed
          ? "ROLLED_BACK"
          : "ROLLBACK_NOT_CONFIRMED",
      });
      return;
    }

    console.error("Invoice creation error:", error);
    res.status(500).json({
      message: rollbackConfirmed
        ? "Invoice creation failed. Transaction rolled back successfully."
        : "Invoice creation failed. Transaction rollback could not be confirmed.",
      rollbackStatus: rollbackConfirmed
        ? "ROLLED_BACK"
        : "ROLLBACK_NOT_CONFIRMED",
    });
  } finally {
    if (session) {
      try {
        await session.endSession();
      } catch (cleanupError: unknown) {
        console.error("Error ending invoice session:", cleanupError);
      }
    }
    try {
      const released = await releaseLock(lock);
      if (!released) {
        console.warn(
          "Redis lock was not released. It will expire automatically.",
        );
      }
    } catch (error: unknown) {
      console.error("Redis lock release error:", error);
    }
  }
};

export const getInvoices = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) {
      res.status(400).json({ message: "Tenant missing" });
      return;
    }

    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;
    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > 50) limit = 50; // Ek page par max 50 invoices
    const skip = (page - 1) * limit;
    const cacheKey = `invoices:${tenantId}:page:${page}:limit:${limit}`;

    // Check Redis Cache first
    const cachedData = await getCache<{
      invoices: unknown[];
      pagination: { currentPage: number; totalPages: number; totalInvoices: number; limit: number };
    }>(cacheKey);

    if (cachedData) {
      res.setHeader("X-Cache", "HIT");
      res.setHeader("Access-Control-Expose-Headers", "X-Cache, X-DB-Query-Time-ms");
      res.status(200).json(cachedData);
      return;
    }

    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

    const totalInvoices = await Invoice.countDocuments({});
    const queryStart = performance.now();
    const invoices = await Invoice.find({})
      .select("clientName amount status idempotencyKey createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();
    const queryTime = performance.now() - queryStart;

    const responseData = {
      invoices,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalInvoices / limit),
        totalInvoices,
        limit,
      },
    };

    await setCache(cacheKey, responseData, 60);

    res.setHeader("X-Cache", "MISS");
    res.setHeader("X-DB-Query-Time-ms", queryTime.toFixed(3));
    res.setHeader("Access-Control-Expose-Headers", "X-Cache, X-DB-Query-Time-ms");
    res.status(200).json(responseData);
  } catch (error) {
    console.error("Get invoices error:", error);
    res.status(500).json({ message: "Error fetching invoices" });
  }
};

export const getAnalytics = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) {
      res.status(400).json({ message: "Tenant missing" });
      return;
    }

    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

    // Parse date filters from query
    const { startDate, endDate } = req.query;

    // Build match stage for date range
    const dateMatch: Record<string, unknown> = {};
    if (startDate || endDate) {
      dateMatch.createdAt = {};
      if (startDate) (dateMatch.createdAt as Record<string, unknown>).$gte = new Date(startDate as string);
      if (endDate) (dateMatch.createdAt as Record<string, unknown>).$lte = new Date(endDate as string);
    }

    const result = await Invoice.aggregate([
      {
        $facet: {
          overview: [
            { $match: dateMatch },
            {
              $group: {
                _id: null,
                totalInvoices: { $sum: 1 },
                totalRevenue: { $sum: "$amount" },
                paidRevenue: {
                  $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] },
                },
                pendingAmount: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0],
                  },
                },
                paidInvoices: {
                  $sum: { $cond: [{ $eq: ["$status", "paid"] }, 1, 0] },
                },
                pendingInvoices: {
                  $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
                },
              },
            },
            {
              $project: {
                _id: 0,
                totalInvoices: 1,
                totalRevenue: 1,
                paidRevenue: 1,
                pendingAmount: 1,
                paidInvoices: 1,
                pendingInvoices: 1,
              },
            },
          ],
          dailyAnalytics: [
            { $match: { createdAt: { $type: "date" }, ...dateMatch } },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                  },
                },
                totalInvoices: { $sum: 1 },
                totalRevenue: { $sum: "$amount" },
                paidRevenue: {
                  $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] },
                },
                pendingAmount: {
                  $sum: { $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0] },
                },
              },
            },
            { $sort: { _id: 1 } },
          ],
          yearlyAnalytics: [
            { $match: { createdAt: { $type: "date" }, ...dateMatch } },
            {
              $group: {
                _id: { $dateToString: { format: "%Y", date: "$createdAt" } },
                totalInvoices: { $sum: 1 },
                totalRevenue: { $sum: "$amount" },
                paidRevenue: {
                  $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] },
                },
                pendingAmount: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0],
                  },
                },
              },
            },
            { $sort: { _id: 1 } },
          ],
        },
      },
    ]);

    const overview = result[0]?.overview[0] || {
      totalInvoices: 0,
      totalRevenue: 0,
      paidRevenue: 0,
      pendingAmount: 0,
      paidInvoices: 0,
      pendingInvoices: 0,
    };

    const dailyAnalytics = result[0]?.dailyAnalytics || [];
    const reportMetrics = await runReportWorker({ overview, monthlyAnalytics: dailyAnalytics });

    res.status(200).json({
      success: true,
      tenantId,
      overview,
      dailyAnalytics,
      yearlyAnalytics: result[0]?.yearlyAnalytics || [],
      reportMetrics,
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({ message: "Error fetching analytics" });
  }
};

export const updateInvoiceStatus = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const tenantId = req.user?.tenantId;
  if (!tenantId) {
    res.status(400).json({ message: "Tenant missing" });
    return;
  }
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    res.status(400).json({ message: "Invalid invoice ID" });
    return;
  }

  const body: unknown = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    res.status(400).json({ message: "Invalid request body" });
    return;
  }

  const fields = Object.keys(body);
  const unsupportedFields = fields.filter((field) => field !== "status");
  if (unsupportedFields.length > 0) {
    res.status(400).json({
      message: "Unsupported invoice field",
      fields: unsupportedFields,
    });
    return;
  }
  if (fields.length !== 1 || !("status" in body)) {
    res.status(400).json({ message: "Invalid request body: status is required" });
    return;
  }

  const status = body.status;
  if (status !== "pending" && status !== "paid") {
    res.status(400).json({ message: "Invalid invoice status" });
    return;
  }

  // 1. Redis Distributed Lock acquire karo
  const lockKey = `ledgerguard:invoice:update:${tenantId}:${req.params.id}`;
  let lock: RedisLock | null;
  try {
    lock = await acquireLock(lockKey);
  } catch (error: unknown) {
    console.error("Redis lock error:", error);
    res.status(503).json({
      message: "Transaction service temporarily unavailable. Redis lock could not be acquired.",
    });
    return;
  }

  if (!lock) {
    res.status(409).json({
      message: "This invoice is already being updated. Please try again.",
    });
    return;
  }

  let session: ClientSession | undefined;
  try {
    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

    session = await db.startSession();
    session.startTransaction();

    const invoice = await Invoice.findById(req.params.id).session(session);
    if (!invoice) {
      await session.abortTransaction();
      res.status(404).json({
        message: "Invoice not found",
        rollbackStatus: "ROLLED_BACK",
      });
      return;
    }

    invoice.status = status;
    await invoice.save({ session });
    await session.commitTransaction();

    // Cache invalidate karo (Note: Ek real app mein pattern-based deletion use karte hain, par abhi ke liye main key delete kar rahe hain)
    await deleteCache(`invoices:${tenantId}:page:1:limit:10`);

    const io = req.app.get("io");
    if (io) {
      io.to(`tenant_${tenantId}`).emit("invoice_updated", invoice);
    }

    res.status(200).json(invoice);
  } catch (error: unknown) {
    let rollbackConfirmed = false;
    if (session?.inTransaction()) {
      try {
        await session.abortTransaction();
        rollbackConfirmed = true;
      } catch (rollbackError: unknown) {
        console.error("Status update rollback error:", rollbackError);
      }
    }
    console.error("Invoice status update error:", error);
    res.status(500).json({
      message: rollbackConfirmed
        ? "Invoice update failed. Transaction rolled back successfully."
        : "Invoice update failed. Transaction rollback could not be confirmed.",
      rollbackStatus: rollbackConfirmed ? "ROLLED_BACK" : "ROLLBACK_NOT_CONFIRMED",
    });
  } finally {
    if (session) {
      try {
        await session.endSession();
      } catch (cleanupError: unknown) {
        console.error("Error ending invoice update session:", cleanupError);
      }
    }
    // 2. Lock ko finally block mein release karo
    if (lock) {
      try {
        const released = await releaseLock(lock);
        if (!released) {
          console.warn("Redis lock was not released. It will expire automatically.");
        }
      } catch (error: unknown) {
        console.error("Redis lock release error:", error);
      }
    }
  }
};

export const deleteInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  const tenantId = req.user?.tenantId;
  if (!tenantId) { res.status(400).json({ message: "Tenant missing" }); return; }
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    res.status(400).json({ message: "Invalid invoice ID" }); return;
  }

  // Redis Lock acquire kar
  const lockKey = `ledgerguard:invoice:delete:${tenantId}:${req.params.id}`;
  let lock: RedisLock | null;
  try {
    lock = await acquireLock(lockKey);
  } catch (error) {
    res.status(503).json({ message: "Service temporarily unavailable." }); return;
  }
  if (!lock) {
    res.status(409).json({ message: "This operation is already in progress." }); return;
  }

  let session: ClientSession | undefined;
  try {
    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

    session = await db.startSession();
    session.startTransaction();

    const invoice = await Invoice.findByIdAndDelete(req.params.id).session(session);
    if (!invoice) {
      await session.abortTransaction();
      res.status(404).json({ message: "Invoice not found" });
      return;
    }

    await session.commitTransaction();

    const io = req.app.get("io");
    if (io) {
      io.to(`tenant_${tenantId}`).emit("invoice_deleted", invoice._id);
    }
    // Cache invalidate karo
    await deleteCache(`invoices:${tenantId}:page:1:limit:10`);

    res.status(200).json({ message: "Invoice deleted successfully" });
  } catch (error: unknown) {
    if (session?.inTransaction()) await session.abortTransaction();
    console.error("Delete invoice error:", error);
    res.status(500).json({ message: "Error deleting invoice" });
  } finally {
    if (session) await session.endSession();
    if (lock) await releaseLock(lock);
  }
};