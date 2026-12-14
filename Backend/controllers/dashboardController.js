import Owner from '../models/Owner.js';
import Room from '../models/Room.js';
import { maskAadhaar } from '../utils/validate.js';
import { HttpError } from '../middlewares/errorHandler.js';

// Only whitelisted fields are returned: no password hash, no googleId.
const dashboardController = async (req, res) => {
  const user = req.user;

  const owner = await Owner.findOne({ userId: user._id }).lean();
  if (!owner) throw new HttpError(404, 'Owner not found');

  const room = await Room.findOne({ ownerId: owner._id }).lean();
  if (!room) throw new HttpError(404, 'Room not found');

  return res.status(200).json({
    userDetails: {
      username: user.username,
      phone: user.phone,
      email: user.email,
      role: user.role,
      profilePicture: user.profilePicture,
      userAddress: user.userAddress,
    },
    ownerDetails: {
      ownerName: owner.ownerName,
      ownerEmail: owner.ownerEmail,
      ownerAadhaar: maskAadhaar(owner.ownerAadhaar),
    },
    roomDetails: room,
  });
};

export default dashboardController;
