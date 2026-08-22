import { Router } from 'express';
import { protect, authorize, tenantGuard } from '../middleware/auth.js';
import { getDashboard } from '../controllers/dashboardController.js';

const router = Router({ mergeParams: true });

router.get('/', protect, authorize('super_admin', 'restaurant_admin'), tenantGuard, getDashboard);

export default router;
