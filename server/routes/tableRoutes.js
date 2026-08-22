import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getTables, createTable, updateTable, deleteTable } from '../controllers/tableController.js';

const router = Router({ mergeParams: true });

router.get('/', getTables); // public for QR scan
router.post('/', protect, authorize('restaurant_admin'), createTable);
router.put('/:tableId', protect, authorize('restaurant_admin', 'staff'), updateTable);
router.delete('/:tableId', protect, authorize('restaurant_admin'), deleteTable);

export default router;
