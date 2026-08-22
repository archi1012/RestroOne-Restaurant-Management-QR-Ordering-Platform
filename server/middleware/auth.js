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

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ message: 'Access denied' });
  next();
};

// Ensures staff/admin can only access their own restaurant's data
export const tenantGuard = (req, res, next) => {
  const restaurantId = req.params.restaurantId || req.body.restaurant;
  if (req.user.role === 'super_admin') return next();
  if (req.user.restaurant?._id?.toString() !== restaurantId)
    return res.status(403).json({ message: 'Access to this restaurant is denied' });
  next();
};
