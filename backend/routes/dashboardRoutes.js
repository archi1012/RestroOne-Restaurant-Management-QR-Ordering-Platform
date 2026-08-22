import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getDashboard } from '../controllers/dashboardController.js';

const router = Router({ mergeParams: true });

router.get('/', protect, authorize('super_admin', 'restaurant_admin'), getDashboard);

export default router;
