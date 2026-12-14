import bcrypt from 'bcrypt';
import User from '../models/User.js';
import cookieToken from '../utils/token.js';
import { setAuthCookie, clearAuthCookie } from '../utils/cookie.js';
import { cleanPhone, cleanEmail, isString } from '../utils/validate.js';
import { HttpError } from '../middlewares/errorHandler.js';

const loginController = async (req, res) => {
  const { email, phone: rawPhone, password } = req.body || {};

  // Log in with an email OR a phone number.
  const identity = email !== undefined ? cleanEmail(email) : cleanPhone(rawPhone);
  const query = identity && (email !== undefined ? { email: identity } : { phone: identity });

  if (!query || !isString(password) || password.length === 0 || password.length > 128) {
    throw new HttpError(400, 'Enter your phone or email and your password');
  }

  const user = await User.findOne(query).select('+password');

  // Same answer for "no such user", "no password set" and "wrong password".
  const ok = user?.password ? await bcrypt.compare(password, user.password) : false;
  if (!ok) {
    throw new HttpError(401, 'Invalid login details');
  }

  setAuthCookie(res, cookieToken(user));
  return res.status(200).json({ message: 'Logged in' });
};

export const logout = (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ message: 'Logged out' });
};

export default loginController;
