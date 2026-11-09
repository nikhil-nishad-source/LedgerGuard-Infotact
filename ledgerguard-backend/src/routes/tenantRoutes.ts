import express from 'express';
import { getDashboardStats } from '../controllers/tenantController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

router.route('/dashboard-stats').get(protect, getDashboardStats);

export default router;