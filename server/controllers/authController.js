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

// POST /api/auth/register  (customer or restaurant_admin)
export const register = async (req, res) => {
  try {
    const { name, email, password, role, restaurantName, restaurantEmail, phone, address } = req.body;

    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });

    const allowedRoles = ['customer', 'restaurant_admin'];
    const userRole = allowedRoles.includes(role) ? role : 'customer';

    const user = await User.create({ name, email, password, role: userRole });

    if (userRole === 'restaurant_admin') {
      const restaurant = await Restaurant.create({
        name: restaurantName || name + "'s Restaurant",
        owner: user._id,
        email: restaurantEmail || email,
        phone,
        address,
      });
      user.restaurant = restaurant._id;
      await user.save();
    }

    sendToken(user, res, 201);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).populate('restaurant');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.isActive)
      return res.status(403).json({ message: 'Account is deactivated' });
    sendToken(user, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  res.json(req.user);
};
