import { Router } from 'express';
import { protect, authorize, tenantGuard } from '../middleware/auth.js';
import { getTables, getTableContext, createTable, updateTable, deleteTable } from '../controllers/tableController.js';

const router = Router({ mergeParams: true });

router.get('/', getTables);
router.get('/:tableId/context', getTableContext);
router.post('/',           protect, authorize('restaurant_admin'), tenantGuard, createTable);
router.put('/:tableId',    protect, authorize('restaurant_admin', 'staff'), tenantGuard, updateTable);
router.delete('/:tableId', protect, authorize('restaurant_admin'), tenantGuard, deleteTable);

export default router;
