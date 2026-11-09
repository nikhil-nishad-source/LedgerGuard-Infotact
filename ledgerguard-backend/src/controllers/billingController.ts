import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { getTenantConnection } from '../config/dynamicDb';
import invoiceSchema from '../models/Invoice';

export const createInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  const tenantId = req.user?.tenantId;
  const { clientName, amount, idempotencyKey } = req.body;

  if (!tenantId) { res.status(400).json({ message: 'Tenant missing' }); return; }
  if (!idempotencyKey) { res.status(400).json({ message: 'Idempotency key is required' }); return; }

  const db = await getTenantConnection(tenantId);
  const Invoice = db.models.Invoice || db.model('Invoice', invoiceSchema);

  const session = await db.startSession();
  session.startTransaction();

  try {
    const existingInvoice = await Invoice.findOne({ idempotencyKey }).session(session);
    
    if (existingInvoice) {
      await session.abortTransaction();
      session.endSession();
      res.status(409).json({ message: 'Duplicate transaction detected. This invoice was already created.' });
      return;
    }

    const newInvoice = new Invoice({
      clientName,
      amount,
      status: 'paid',
      idempotencyKey
    });

    await newInvoice.save({ session });

    await session.commitTransaction();
    session.endSession();

    const io = req.app.get('io');
    if (io) {
      io.to(`tenant_${tenantId}`).emit('invoice_created', newInvoice);
    }

    res.status(201).json(newInvoice);;

    res.status(201).json(newInvoice);
  } catch (error: any) {
    await session.abortTransaction();
    session.endSession();
    
    if (error.code === 11000) {
      res.status(409).json({ message: 'Duplicate transaction detected by Database constraint.' });
      return;
    }
    res.status(500).json({ message: 'Error creating invoice' });
  }
};

export const getInvoices = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) { res.status(400).json({ message: 'Tenant missing' }); return; }

    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model('Invoice', invoiceSchema);

    const invoices = await Invoice.find({}).sort({ createdAt: -1 });
    res.status(200).json(invoices);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching invoices' });
  }
};

export const getAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) { res.status(400).json({ message: 'Tenant missing' }); return; }

    const db = await getTenantConnection(tenantId);
    const Invoice = db.models.Invoice || db.model('Invoice', invoiceSchema);

    const stats = await Invoice.aggregate([
      {
        $group: {
          _id: "$status",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics' });
  }
};