import express from 'express';
import { createInvoice, getInvoices, getAnalytics, updateInvoiceStatus, deleteInvoice } from '../controllers/billingController';
import { protect } from '../middlewares/authMiddleware';


const router = express.Router();

router.route('/')
  .post(protect, createInvoice)
  .get(protect, getInvoices);

router.route('/analytics')
  .get(protect, getAnalytics);

router.route('/:id').put(protect, updateInvoiceStatus).delete(protect, deleteInvoice);;

export default router;