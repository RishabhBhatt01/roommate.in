import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { HttpError } from '../middlewares/errorHandler.js';

const Password = async (req, res) => {
  const { password } = req.body || {};

  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters');
  }
  // bcrypt only uses the first 72 bytes.
  if (Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password is too long (max 72 characters)');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.findByIdAndUpdate(req.user._id, {
    password: hashedPassword,
  });
  if (!user) throw new HttpError(404, 'User not found');

  res.status(200).json({ message: 'Password set successfully' });
};

export default Password;
