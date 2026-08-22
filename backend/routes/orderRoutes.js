import { Router } from 'express';
import { protect, authorize, tenantGuard, optionalAuth } from '../middleware/auth.js';
import { createOrder, getOrders, getOrder, updateOrderStatus, getMyOrders } from '../controllers/orderController.js';

const router = Router({ mergeParams: true });

// Customers place orders — must be authenticated as customer
router.post('/', protect, authorize('customer'), createOrder);

// Staff/admin view orders for their restaurant
router.get('/', protect, authorize('super_admin', 'restaurant_admin', 'staff'), tenantGuard, getOrders);

// Customer views their own orders across all restaurants
router.get('/my', protect, authorize('customer'), getMyOrders);

// Single order — accessible by staff of that restaurant or the customer who placed it
router.get('/:orderId', protect, tenantGuard, getOrder);

// Status update — staff/admin only, must belong to this restaurant
router.patch('/:orderId/status', protect, authorize('restaurant_admin', 'staff'), tenantGuard, updateOrderStatus);

export default router;
