import { Router } from 'express';
import { getSystemMetrics } from '../controllers/admin';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// Protect all routes and restrict to admin only
router.use(protect, restrictTo('admin'));

router.get('/metrics', getSystemMetrics);

export default router;
