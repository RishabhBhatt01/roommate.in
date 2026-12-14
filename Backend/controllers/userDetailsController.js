import User from '../models/User.js';
import { cleanString } from '../utils/validate.js';
import { HttpError } from '../middlewares/errorHandler.js';

// Saves the user's name. Owner features are switched on separately with
// POST /api/become-owner (that needs a phone number on the account).
const userDetailsController = async (req, res) => {
  const username = cleanString(req.body?.username, 2, 50);
  if (!username) {
    throw new HttpError(400, 'Name must be 2 to 50 characters');
  }
  await User.findByIdAndUpdate(req.user._id, { username });
  return res.json({ message: 'User updated successfully' });
};

export default userDetailsController;
