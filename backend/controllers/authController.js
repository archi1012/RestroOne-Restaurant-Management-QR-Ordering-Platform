import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import { generateToken } from '../utils/jwt.js';

const sendToken = (user, res, statusCode = 200) => {
  const token = generateToken({ id: user._id, role: user.role });
  res.status(statusCode).json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      restaurant: user.restaurant,
    },
  });
};

// POST /api/auth/customer/register — customers only, public
export const customerRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password, role: 'customer' });
    sendToken(user, res, 201);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/customer/login — customers only
export const customerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: 'customer' });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });
    sendToken(user, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/employee/login — staff + restaurant_admin only, no self-registration
export const employeeLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: { $in: ['restaurant_admin', 'staff'] } }).populate('restaurant');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });
    if (!user.restaurant) return res.status(403).json({ message: 'No restaurant assigned to this account' });
    sendToken(user, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/admin/login — super_admin only, separate endpoint
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: 'super_admin' });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });
    sendToken(user, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  res.json(req.user);
};
