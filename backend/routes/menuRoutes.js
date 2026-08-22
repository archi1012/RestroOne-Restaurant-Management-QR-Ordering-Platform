import { Router } from 'express';
import { protect, authorize, tenantGuard } from '../middleware/auth.js';
import { getMenu, createItem, updateItem, deleteItem, toggleAvailability } from '../controllers/menuController.js';

const router = Router({ mergeParams: true });

router.get('/', getMenu); // public
router.post('/',           protect, authorize('restaurant_admin', 'staff'), tenantGuard, createItem);
router.put('/:itemId',     protect, authorize('restaurant_admin', 'staff'), tenantGuard, updateItem);
router.delete('/:itemId',  protect, authorize('restaurant_admin'), tenantGuard, deleteItem);
router.patch('/:itemId/toggle', protect, authorize('restaurant_admin', 'staff'), tenantGuard, toggleAvailability);

export default router;
