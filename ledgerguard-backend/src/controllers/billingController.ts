import { Response } from "express";
import mongoose, { ClientSession } from "mongoose";
import { AuthRequest } from "../middlewares/authMiddleware";
import { getTenantConnection } from "../config/dynamicDb";
import invoiceSchema from "../models/Invoice";
import { Worker } from "worker_threads";
import path from "path";

// ye worker setup karne ka.
const runReportWorker = (data: {
  overview: any;
  monthlyAnalytics: any[];
}): Promise<any> => {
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

    worker.once("message", resolve);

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

  if (!tenantId) {
    res.status(400).json({ message: "Tenant missing" });
    return;
  }
  const body: unknown = req.body;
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
      res.status(409).json({
        message:
          "Duplicate transaction detected. This invoice was already created.",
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

    const io = req.app.get("io");
    if (io) {
      io.to(`tenant_${tenantId}`).emit("invoice_created", newInvoice);
    }

    res.status(201).json(newInvoice);
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        message: "Duplicate transaction detected by Database constraint.",
      });
      return;
    }
    res.status(500).json({ message: "Error creating invoice" });
  } finally {
    if (session) {
      try {
        if (session.inTransaction()) {
          await session.abortTransaction();
        }
      } catch (cleanupError) {
        console.error("Error aborting invoice transaction:", cleanupError);
      }

      try {
        await session.endSession();
      } catch (cleanupError) {
        console.error("Error ending invoice session:", cleanupError);
      }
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

    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model("Invoice", invoiceSchema);

    const invoices = await Invoice.find({}).sort({ createdAt: -1 });
    res.status(200).json(invoices);
  } catch (error) {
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

    const result = await Invoice.aggregate([
      {
        $facet: {
          // Overall invoice statistics
          overview: [
            {
              $group: {
                _id: null,

                totalInvoices: { $sum: 1 },
                totalRevenue: { $sum: "$amount" },

                paidRevenue: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0],
                  },
                },

                pendingAmount: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0],
                  },
                },

                paidInvoices: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "paid"] }, 1, 0],
                  },
                },

                pendingInvoices: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
                  },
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

          // Monthly invoice statistics
          monthlyAnalytics: [
            {
              $match: {
                createdAt: { $type: "date" },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m",
                    date: "$createdAt",
                  },
                },

                totalInvoices: { $sum: 1 },
                totalRevenue: { $sum: "$amount" },

                paidRevenue: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0],
                  },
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

          // Yearly invoice statistics
          yearlyAnalytics: [
            {
              $match: {
                createdAt: { $type: "date" },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y",
                    date: "$createdAt",
                  },
                },

                totalInvoices: { $sum: 1 },
                totalRevenue: { $sum: "$amount" },

                paidRevenue: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0],
                  },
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

    // workercode

    const overview = result[0]?.overview[0] || {
      totalInvoices: 0,
      totalRevenue: 0,
      paidRevenue: 0,
      pendingAmount: 0,
      paidInvoices: 0,
      pendingInvoices: 0,
    };

    const monthlyAnalytics = result[0]?.monthlyAnalytics || [];

    const reportMetrics = await runReportWorker({
      overview,
      monthlyAnalytics,
    });

    res.status(200).json({
      success: true,
      tenantId,
      overview,
      monthlyAnalytics,
      yearlyAnalytics: result[0]?.yearlyAnalytics || [],
      reportMetrics,
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({ message: "Error fetching analytics" });
  }
};

export const updateInvoiceStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) {
      res.status(400).json({ message: 'Tenant missing' });
      return;
    }

    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      res.status(400).json({ message: 'Invalid invoice ID' });
      return;
    }

    const body: unknown = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ message: 'Invalid request body' });
      return;
    }

    const fields = Object.keys(body);
    const unsupportedFields = fields.filter((field) => field !== 'status');
    if (unsupportedFields.length > 0) {
      res.status(400).json({
        message: 'Unsupported invoice field',
        fields: unsupportedFields,
      });
      return;
    }

    if (fields.length !== 1 || !('status' in body)) {
      res.status(400).json({ message: 'Invalid request body: status is required' });
      return;
    }

    if (body.status !== 'pending' && body.status !== 'paid') {
      res.status(400).json({ message: 'Invalid invoice status' });
      return;
    }

    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model('Invoice', invoiceSchema);

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    invoice.status = body.status;
    await invoice.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`tenant_${tenantId}`).emit('invoice_updated', invoice);
    }

    res.status(200).json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Error updating invoice' });
  }
};

export const deleteInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) { res.status(400).json({ message: 'Tenant missing' }); return; }

    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      res.status(400).json({ message: 'Invalid invoice ID' });
      return;
    }

    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model('Invoice', invoiceSchema);

    const invoice = await Invoice.findByIdAndDelete(req.params.id);

    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`tenant_${tenantId}`).emit('invoice_deleted', invoice._id);
    }

    res.status(200).json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting invoice' });
  }
};
