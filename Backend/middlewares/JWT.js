import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { JWT_SECRET_KEY } from '../config/envConfig.js';

export const requireAuth = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET_KEY, { issuer: 'roommate.in' });

    // password has select:false in the model, so the hash is not loaded here.
    const user = await User.findById(decoded._id);

    if (!user) {
      return res.status(401).json({ error: 'User not found', message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token', message: 'Invalid token' });
  }
};
