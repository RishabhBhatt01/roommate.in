import User from '../models/User.js';

// Everything the frontend needs to decide what to show. No password hash.
const me = async (req, res) => {
  const u = req.user;
  const hasPassword = !!(await User.exists({
    _id: u._id,
    password: { $nin: ['', null] },
  }));
  return res.status(200).json({
    id: u._id,
    username: u.username || '',
    phone: u.phone || null,
    email: u.email || null,
    profilePicture: u.profilePicture || '',
    isOwner: !!u.isOwner,
    // Old screens still read "role". Remove once the frontend uses isOwner.
    role: u.isOwner ? 'owner' : u.username ? 'tenant' : undefined,
    hasPhone: !!u.phone,
    hasEmail: !!u.email,
    hasGoogle: !!u.googleId,
    hasPassword,
    hasLocation: !!u.hasLocation,
    // Used by the login screens to decide: name saved -> /home, else /user-details.
    isProfileComplete: !!u.username,
  });
};
export default me;
