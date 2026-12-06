import express from 'express';
import { getAllTenants, deleteTenant, impersonateTenant, getAdminOverview, getAllInvoices, getAdminAnalytics } from '../controllers/adminController';
import { protect } from '../middlewares/authMiddleware';
import { superAdminProtect } from '../middlewares/adminMiddleware';

const router = express.Router();

router.use(protect, superAdminProtect); // Saare routes protect hain

router.get('/tenants', getAllTenants);
router.delete('/tenants/:tenantId', deleteTenant);
router.post('/impersonate', impersonateTenant);
router.get('/overview', getAdminOverview);
router.get('/invoices', getAllInvoices);
router.get('/analytics', getAdminAnalytics);

export default router;