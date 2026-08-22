import { Router } from 'express';
import { body } from 'express-validator';
import { customerRegister, customerLogin, employeeLogin, adminLogin, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const emailPass = [body('email').isEmail(), body('password').notEmpty()];
const withName  = [...emailPass, body('name').notEmpty()];

// Customer — public self-service
router.post('/customer/register', [...withName, body('password').isLength({ min: 6 })], validate, customerRegister);
router.post('/customer/login',    emailPass, validate, customerLogin);

// Employee — login only, no public registration
router.post('/employee/login', emailPass, validate, employeeLogin);

// Super Admin — separate, non-public endpoint
router.post('/admin/login', emailPass, validate, adminLogin);

router.get('/me', protect, getMe);

export default router;
