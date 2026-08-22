import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { createOrder, getOrders, getOrder, updateOrderStatus, getMyOrders } from '../controllers/orderController.js';

const router = Router({ mergeParams: true });

router.post('/', protect, createOrder);
router.get('/', protect, authorize('super_admin', 'restaurant_admin', 'staff'), getOrders);
router.get('/my', protect, authorize('customer'), getMyOrders);
router.get('/:orderId', protect, getOrder);
router.patch('/:orderId/status', protect, authorize('restaurant_admin', 'staff'), updateOrderStatus);

export default router;
