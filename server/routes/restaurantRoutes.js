import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getAllRestaurants, getRestaurant, updateRestaurant,
  approveRestaurant, getStaff, addStaff, removeStaff
} from '../controllers/restaurantController.js';

const router = Router();

router.get('/', protect, authorize('super_admin'), getAllRestaurants);
router.get('/:id', getRestaurant); // public for customer menu page
router.put('/:id', protect, authorize('super_admin', 'restaurant_admin'), updateRestaurant);
router.patch('/:id/approve', protect, authorize('super_admin'), approveRestaurant);

router.get('/:id/staff', protect, authorize('super_admin', 'restaurant_admin'), getStaff);
router.post('/:id/staff', protect, authorize('restaurant_admin'), addStaff);
router.delete('/:id/staff/:userId', protect, authorize('restaurant_admin'), removeStaff);

export default router;
