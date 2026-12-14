import mongoose from 'mongoose';

// One account per person. Phone, email and Google can all be linked to it.
const userSchema = new mongoose.Schema(
  {
    username: { type: String },

    // Anyone can become an owner later (POST /api/become-owner).
    isOwner: { type: Boolean, default: false },

    authProvider: {
      type: String,
      enum: ['google', 'phone', 'email', 'both'],
    },

    // Phone, email and googleId are unique, but many users will not have all
    // three, so the indexes are "sparse" (users without the field are skipped).
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    googleId: { type: String, unique: true, sparse: true },
    phone: { type: String, unique: true, sparse: true },

    password: {
      type: String,
      default: '',
      select: false, // never loaded unless asked for with .select('+password')
    },
    profilePicture: { type: String, default: '' },
    userAddress: { type: String, default: '' },

    isProfileComplete: { type: Boolean, default: false },

    // true only after the user saved a real address or GPS position.
    // (The old default coordinates [0,0] could not tell "no location yet".)
    hasLocation: { type: Boolean, default: false },

    // No default and no geo index: it only exists once a location is saved.
    addressCoordinates: {
      type: { type: String, enum: ['Point'] },
      coordinates: { type: [Number], default: undefined },
    },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;
