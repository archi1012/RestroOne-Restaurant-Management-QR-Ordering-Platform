import { Router } from 'express';
import { protect, authorize, tenantGuard } from '../middleware/auth.js';
import {
  getAllRestaurants, getRestaurant, createRestaurant, updateRestaurant, approveRestaurant, regenerateRestaurantQr,
  deleteRestaurant, getStaff, addStaff, removeStaff, getRestaurantCustomers
} from '../controllers/restaurantController.js';

const router = Router();

// Super admin only
router.get('/',    protect, authorize('super_admin'), getAllRestaurants);
router.post('/', protect, authorize('super_admin'), createRestaurant);
router.patch('/:id/approve', protect, authorize('super_admin'), approveRestaurant);
router.post('/:id/qr', protect, authorize('super_admin'), regenerateRestaurantQr);
router.delete('/:id', protect, authorize('super_admin'), deleteRestaurant);
router.get('/:id/customers', protect, authorize('super_admin'), getRestaurantCustomers);

// Public
router.get('/:id', getRestaurant);

// Admin/staff — tenantGuard enforces they belong to this restaurant
router.put('/:id', protect, authorize('super_admin', 'restaurant_admin'), tenantGuard, updateRestaurant);

// Staff management — super_admin can manage any, restaurant_admin only their own
router.get('/:id/staff',           protect, authorize('super_admin', 'restaurant_admin'), tenantGuard, getStaff);
router.post('/:id/staff',          protect, authorize('super_admin'), addStaff);
router.delete('/:id/staff/:userId', protect, authorize('super_admin', 'restaurant_admin'), tenantGuard, removeStaff);

export default router;
