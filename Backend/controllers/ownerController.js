import User from '../models/User.js';
import Owner from '../models/Owner.js';
import { cleanEmail } from '../utils/validate.js';
import { HttpError } from '../middlewares/errorHandler.js';

const ownerController = async (req, res) => {
  const ownerEmail = cleanEmail(req.body?.ownerEmail);
  const aadhaar = req.body?.ownerAadhaar;

  if (!ownerEmail) throw new HttpError(400, 'Enter a valid email');
  if (typeof aadhaar !== 'string' || !/^\d{12}$/.test(aadhaar.trim())) {
    throw new HttpError(400, 'Aadhaar must be 12 digits');
  }

  const userId = req.user._id;
  if (req.user.isOwnerDetailsComplete) {
    throw new HttpError(400, 'Owner details already submitted');
  }
  if (req.user.role !== 'owner') {
    throw new HttpError(403, 'User is not an owner');
  }
  if (await Owner.findOne({ userId })) {
    throw new HttpError(400, 'Owner details already submitted');
  }

  try {
    await Owner.create({
      userId,
      ownerName: req.user.username,
      ownerEmail,
      ownerAadhaar: aadhaar.trim(),
    });
  } catch (err) {
    if (err.code === 11000) {
      throw new HttpError(409, 'This email or Aadhaar is already registered');
    }
    throw err;
  }

  await User.findByIdAndUpdate(userId, { isOwnerDetailsComplete: true });
  res.status(200).json({ message: 'success' });
};

export default ownerController;
