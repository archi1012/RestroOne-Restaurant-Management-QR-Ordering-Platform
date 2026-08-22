import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getMenu, createItem, updateItem, deleteItem, toggleAvailability } from '../controllers/menuController.js';

const router = Router({ mergeParams: true });

router.get('/', getMenu); // public
router.post('/', protect, authorize('restaurant_admin', 'staff'), createItem);
router.put('/:itemId', protect, authorize('restaurant_admin', 'staff'), updateItem);
router.delete('/:itemId', protect, authorize('restaurant_admin'), deleteItem);
router.patch('/:itemId/toggle', protect, authorize('restaurant_admin', 'staff'), toggleAvailability);

export default router;
