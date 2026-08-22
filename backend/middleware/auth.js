import { verifyToken } from '../utils/jwt.js';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorized' });
  try {
    const decoded = verifyToken(auth.split(' ')[1]);
    req.user = await User.findById(decoded.id).select('-password').populate('restaurant');
    if (!req.user || !req.user.isActive) return res.status(401).json({ message: 'Not authorized' });
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid or expired' });
  }
};

// Optional auth — attaches user if token present, never blocks
export const optionalAuth = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return next();
  try {
    const decoded = verifyToken(auth.split(' ')[1]);
    req.user = await User.findById(decoded.id).select('-password').populate('restaurant');
  } catch { /* ignore */ }
  next();
};

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ message: 'Access denied' });
  next();
};

// Tenant isolation — only trusts :restaurantId URL param, never req.body
// Customers pass freely (their orders are scoped by customerId server-side)
export const tenantGuard = (req, res, next) => {
  if (req.user.role === 'super_admin') return next();
  if (req.user.role === 'customer') return next();
  const restaurantId = req.params.restaurantId || req.params.id;
  if (!restaurantId) return res.status(400).json({ message: 'Restaurant context missing' });
  if (req.user.restaurant?._id?.toString() !== restaurantId)
    return res.status(403).json({ message: 'Access to this restaurant is denied' });
  next();
};
